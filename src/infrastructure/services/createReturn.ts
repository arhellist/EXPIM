import { Prisma } from '@prisma/client';
import type { Marketplace } from '@prisma/client';
import { planFifoRestoration } from '@/domain/fifo/restoreReturn';
import { buildReturnFinancialEntries, money } from '@/domain/finance/aggregates';
import { prisma } from '@/infrastructure/prisma/client';

const toMoney = (value: string | number) => new Prisma.Decimal(money(value).toFixed(2));

export class ReturnValidationError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status = 400, details?: unknown) {
    super(message);
    this.name = 'ReturnValidationError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export class ReturnConflictError extends Error {
  readonly code: string;
  readonly status = 409;
  readonly details?: unknown;

  constructor(code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ReturnConflictError';
    this.code = code;
    this.details = details;
  }
}

export type CreateReturnInput = {
  saleItemId: string;
  quantity: number;
  amount: number;
  returnedAt: Date;
  idempotencyKey?: string;
};

export type ReturnDto = {
  id: string;
  saleItemId: string;
  quantity: number;
  amount: string;
  returnedAt: string;
  saleId: string;
  productId: string;
  sku: string;
};

export async function findReturnById(id: string): Promise<ReturnDto | null> {
  const row = await prisma.return.findUnique({
    where: { id },
    include: {
      saleItem: {
        include: { product: { select: { sku: true } }, sale: { select: { id: true } } },
      },
    },
  });
  if (!row) return null;
  return {
    id: row.id,
    saleItemId: row.saleItemId,
    quantity: row.quantity,
    amount: row.amount.toString(),
    returnedAt: row.returnedAt.toISOString(),
    saleId: row.saleItem.sale.id,
    productId: row.saleItem.productId,
    sku: row.saleItem.product.sku,
  };
}

/** Возврат строки продажи: обратный FIFO, Return, FT RETURN_*. */
export async function createReturn(
  input: CreateReturnInput,
): Promise<{ item: ReturnDto; status: 200 | 201 }> {
  if (input.quantity <= 0) {
    throw new ReturnValidationError('INVALID_QUANTITY', 'quantity must be positive');
  }

  if (input.idempotencyKey) {
    const existing = await prisma.return.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
    if (existing) {
      const dto = await findReturnById(existing.id);
      if (!dto) throw new Error('idempotent return missing');
      return { item: dto, status: 200 };
    }
  }

  const saleItem = await prisma.saleItem.findUnique({
    where: { id: input.saleItemId },
    include: {
      sale: true,
      product: { select: { sku: true } },
      returns: true,
      fifoConsumptions: true,
    },
  });
  if (!saleItem) {
    throw new ReturnValidationError('SALE_ITEM_NOT_FOUND', 'Sale item not found', 404);
  }

  const alreadyReturned = saleItem.returns.reduce((s, r) => s + r.quantity, 0);
  if (alreadyReturned + input.quantity > saleItem.quantity) {
    throw new ReturnConflictError('RETURN_EXCEEDS_SOLD', 'Return quantity exceeds sold', {
      sold: saleItem.quantity,
      alreadyReturned,
      requested: input.quantity,
    });
  }

  const { lines, cogsReversed } = planFifoRestoration(
    saleItem.fifoConsumptions.map((c) => ({
      id: c.id,
      lotId: c.lotId,
      quantity: c.quantity,
      amount: money(c.amount.toString()),
    })),
    input.quantity,
  );

  const revenueAmount = money(input.amount);
  const returnId = await prisma.$transaction(async (tx) => {
    const ret = await tx.return.create({
      data: {
        saleItemId: saleItem.id,
        quantity: input.quantity,
        amount: toMoney(revenueAmount.toString()),
        returnedAt: input.returnedAt,
        idempotencyKey: input.idempotencyKey,
      },
    });

    for (const line of lines) {
      const consumption = await tx.fifoConsumption.findUniqueOrThrow({ where: { id: line.consumptionId } });
      const newQty = consumption.quantity - line.quantity;
      if (newQty === 0) {
        await tx.fifoConsumption.delete({ where: { id: consumption.id } });
      } else {
        const newAmount = money(consumption.amount.toString()).minus(line.amount);
        await tx.fifoConsumption.update({
          where: { id: consumption.id },
          data: {
            quantity: newQty,
            amount: toMoney(newAmount.toString()),
          },
        });
      }
      await tx.inventoryLot.update({
        where: { id: line.lotId },
        data: { quantityRemaining: { increment: line.quantity } },
      });
    }

    const marketplace = saleItem.sale.marketplace as Marketplace;
    const drafts = buildReturnFinancialEntries({
      returnId: ret.id,
      saleId: saleItem.sale.id,
      productId: saleItem.productId,
      marketplace,
      revenueAmount,
      cogsAmount: cogsReversed,
      returnedAt: input.returnedAt,
    });
    for (const d of drafts) {
      await tx.financialTransaction.create({
        data: {
          type: d.type,
          amount: toMoney(d.amount.toString()),
          occurredAt: d.occurredAt,
          productId: d.productId,
          marketplace,
          saleId: d.saleId,
          sourceType: d.sourceType,
          sourceId: d.sourceId,
        },
      });
    }

    return ret.id;
  });

  const dto = await findReturnById(returnId);
  if (!dto) throw new Error('return missing after create');
  return { item: dto, status: 201 };
}