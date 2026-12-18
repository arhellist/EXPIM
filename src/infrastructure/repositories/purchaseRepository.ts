import { Prisma } from '@prisma/client';
import type { CreatePurchaseBody } from '@/lib/validation/purchases';
import { writeAuditLog } from '@/infrastructure/audit/auditLog';
import { prisma } from '@/infrastructure/prisma/client';
import { recalculateProductFromDate } from '@/infrastructure/recalc/recalculateProductFromDate';

const money = (n: number) => new Prisma.Decimal(n.toFixed(2));

export class PurchaseValidationError extends Error {
  readonly code: string;
  readonly status = 400;
  readonly details?: unknown;

  constructor(code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'PurchaseValidationError';
    this.code = code;
    this.details = details;
  }
}

export type PurchaseItemDto = {
  id: string;
  productId: string;
  quantity: number;
  unitCost: string;
  lot: {
    id: string;
    quantityInitial: number;
    quantityRemaining: number;
    unitCost: string;
    receivedAt: string;
  };
};

export type PurchaseReceiptDto = {
  id: string;
  receivedAt: string;
  documentNumber: string | null;
  comment: string | null;
  createdAt: string;
  items: PurchaseItemDto[];
};

function serializeReceipt(
  receipt: {
    id: string;
    receivedAt: Date;
    documentNumber: string | null;
    comment: string | null;
    createdAt: Date;
    items: Array<{
      id: string;
      productId: string;
      quantity: number;
      unitCost: Prisma.Decimal;
      lot: {
        id: string;
        quantityInitial: number;
        quantityRemaining: number;
        unitCost: Prisma.Decimal;
        receivedAt: Date;
      } | null;
    }>;
  },
): PurchaseReceiptDto {
  return {
    id: receipt.id,
    receivedAt: receipt.receivedAt.toISOString(),
    documentNumber: receipt.documentNumber,
    comment: receipt.comment,
    createdAt: receipt.createdAt.toISOString(),
    items: receipt.items.map((item) => {
      if (!item.lot) {
        throw new Error(`PurchaseItem ${item.id} without lot`);
      }
      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        unitCost: item.unitCost.toFixed(2),
        lot: {
          id: item.lot.id,
          quantityInitial: item.lot.quantityInitial,
          quantityRemaining: item.lot.quantityRemaining,
          unitCost: item.lot.unitCost.toFixed(2),
          receivedAt: item.lot.receivedAt.toISOString(),
        },
      };
    }),
  };
}

const receiptInclude = {
  items: {
    include: { lot: true },
  },
} as const;

/** Список поступлений: receivedAt desc, с items и лотами. */
export async function listPurchaseReceipts(page: number, pageSize = 20): Promise<PurchaseReceiptDto[]> {
  const skip = (page - 1) * pageSize;
  const rows = await prisma.purchaseReceipt.findMany({
    skip,
    take: pageSize,
    orderBy: { receivedAt: 'desc' },
    include: receiptInclude,
  });
  return rows.map(serializeReceipt);
}

/** Создание поступления, лотов 1:1 и audit; backdating → пересчёт FIFO. */
export async function createPurchaseReceipt(body: CreatePurchaseBody): Promise<PurchaseReceiptDto> {
  const productIds = Array.from(new Set(body.items.map((i) => i.productId)));
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true },
  });
  if (products.length !== productIds.length) {
    const found = new Set(products.map((p) => p.id));
    const missing = productIds.filter((id) => !found.has(id));
    throw new PurchaseValidationError('PRODUCT_NOT_FOUND', 'Product not found', { productIds: missing });
  }

  const created = await prisma.$transaction(async (tx) => {
    const receipt = await tx.purchaseReceipt.create({
      data: {
        receivedAt: body.receivedAt,
        documentNumber: body.documentNumber,
        comment: body.comment,
      },
    });

    const items: Array<{
      id: string;
      productId: string;
      quantity: number;
      unitCost: Prisma.Decimal;
      lot: {
        id: string;
        quantityInitial: number;
        quantityRemaining: number;
        unitCost: Prisma.Decimal;
        receivedAt: Date;
      };
    }> = [];

    for (const line of body.items) {
      const item = await tx.purchaseItem.create({
        data: {
          receiptId: receipt.id,
          productId: line.productId,
          quantity: line.quantity,
          unitCost: money(line.unitCost),
        },
      });
      const lot = await tx.inventoryLot.create({
        data: {
          productId: line.productId,
          purchaseItemId: item.id,
          quantityInitial: line.quantity,
          quantityRemaining: line.quantity,
          unitCost: money(line.unitCost),
          receivedAt: body.receivedAt,
        },
      });
      items.push({ ...item, lot });
    }

    await writeAuditLog(tx, {
      entityType: 'PurchaseReceipt',
      entityId: receipt.id,
      action: 'PURCHASE_CREATED',
      payload: { id: receipt.id },
    });

    return { ...receipt, items };
  });

  for (const productId of productIds) {
    const saleAfter = await prisma.saleItem.findFirst({
      where: {
        productId,
        sale: { soldAt: { gte: body.receivedAt } },
      },
      select: { id: true },
    });
    if (saleAfter) {
      await recalculateProductFromDate(productId, body.receivedAt);
    }
  }

  const full = await prisma.purchaseReceipt.findUniqueOrThrow({
    where: { id: created.id },
    include: receiptInclude,
  });
  return serializeReceipt(full);
}