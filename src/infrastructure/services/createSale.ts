import { Prisma } from '@prisma/client';
import type { Marketplace } from '@prisma/client';
import Decimal from 'decimal.js';
import { consumeFifo, type FifoLot } from '@/domain/fifo/consume';
import { InsufficientStockError } from '@/domain/fifo/errors';
import { buildSaleFinancialEntries, money } from '@/domain/finance/aggregates';
import type { CreateSaleBody } from '@/lib/validation/sales';
import { prisma } from '@/infrastructure/prisma/client';
import { recalculateProductFromDate } from '@/infrastructure/recalc/recalculateProductFromDate';
import { findSaleById, type SaleDto } from '@/infrastructure/repositories/saleRepository';

const toMoney = (n: number | string) => new Prisma.Decimal(new Decimal(n).toFixed(2));

export class SaleValidationError extends Error {
  readonly code: string;
  readonly status = 400;
  readonly details?: unknown;

  constructor(code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'SaleValidationError';
    this.code = code;
    this.details = details;
  }
}

export class InsufficientStockBusinessError extends Error {
  readonly code = 'INSUFFICIENT_STOCK';
  readonly status = 409;
  readonly details: { sku: string; productId: string; requested: number; available: number };

  constructor(details: { sku: string; productId: string; requested: number; available: number }) {
    super(`Insufficient stock for ${details.sku}`);
    this.name = 'InsufficientStockBusinessError';
    this.details = details;
  }
}

async function hasLaterSale(productId: string, soldAt: Date): Promise<boolean> {
  const row = await prisma.saleItem.findFirst({
    where: { productId, sale: { soldAt: { gt: soldAt } } },
    select: { id: true },
  });
  return row !== null;
}

async function persistRevenueForSaleItems(saleId: string): Promise<void> {
  const sale = await prisma.sale.findUniqueOrThrow({
    where: { id: saleId },
    include: { items: true },
  });
  await prisma.$transaction(async (tx) => {
    for (const item of sale.items) {
      const existing = await tx.financialTransaction.findFirst({
        where: { type: 'REVENUE', sourceType: 'SALE_ITEM', sourceId: item.id },
      });
      if (existing) continue;
      const amount = item.unitPrice.mul(item.quantity);
      await tx.financialTransaction.create({
        data: {
          type: 'REVENUE',
          amount,
          occurredAt: sale.soldAt,
          productId: item.productId,
          marketplace: sale.marketplace,
          saleId: sale.id,
          sourceType: 'SALE_ITEM',
          sourceId: item.id,
        },
      });
    }
  });
}

/** Создание продажи с FIFO, FT и обработкой backdating. */
export async function createSale(body: CreateSaleBody): Promise<{ sale: SaleDto; status: 200 | 201 }> {
  if (body.idempotencyKey) {
    const existing = await prisma.sale.findUnique({
      where: { idempotencyKey: body.idempotencyKey },
      include: { items: true },
    });
    if (existing) {
      const dto = await findSaleById(existing.id);
      if (!dto) throw new Error('idempotent sale missing');
      return { sale: dto, status: 200 };
    }
  }

  const productIds = Array.from(new Set(body.items.map((i) => i.productId)));
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, sku: true },
  });
  if (products.length !== productIds.length) {
    const found = new Set(products.map((p) => p.id));
    const missing = productIds.filter((id) => !found.has(id));
    throw new SaleValidationError('PRODUCT_NOT_FOUND', 'Product not found', { productIds: missing });
  }
  const skuById = new Map(products.map((p) => [p.id, p.sku]));

  const backdatingProducts = new Set<string>();
  for (const pid of productIds) {
    if (await hasLaterSale(pid, body.soldAt)) backdatingProducts.add(pid);
  }

  let saleId: string;

  try {
    if (backdatingProducts.size > 0) {
      const created = await prisma.$transaction(async (tx) => {
        const sale = await tx.sale.create({
          data: {
            marketplace: body.marketplace,
            soldAt: body.soldAt,
            externalSaleId: body.externalSaleId,
            idempotencyKey: body.idempotencyKey,
            status: 'COMPLETED',
          },
        });
        for (const line of body.items) {
          await tx.saleItem.create({
            data: {
              saleId: sale.id,
              productId: line.productId,
              quantity: line.quantity,
              unitPrice: toMoney(line.unitPrice),
            },
          });
        }
        return sale.id;
      });

      saleId = created;
      try {
        for (const pid of productIds) {
          if (backdatingProducts.has(pid)) {
            await recalculateProductFromDate(pid, body.soldAt);
          } else {
            await applyInlineFifoForSale(saleId, pid);
          }
        }
        await persistRevenueForSaleItems(saleId);
      } catch (err) {
        await prisma.sale.delete({ where: { id: saleId } }).catch(() => undefined);
        if (err instanceof InsufficientStockError) {
          const sku = skuById.get(err.productId) ?? err.productId;
          throw new InsufficientStockBusinessError({
            sku,
            productId: err.productId,
            requested: err.requested,
            available: err.available,
          });
        }
        throw err;
      }
    } else {
      saleId = await prisma.$transaction(async (tx) => {
        const sale = await tx.sale.create({
          data: {
            marketplace: body.marketplace,
            soldAt: body.soldAt,
            externalSaleId: body.externalSaleId,
            idempotencyKey: body.idempotencyKey,
            status: 'COMPLETED',
          },
        });

        const saleItems: Array<{ id: string; productId: string; quantity: number; unitPrice: Prisma.Decimal }> = [];
        for (const line of body.items) {
          const item = await tx.saleItem.create({
            data: {
              saleId: sale.id,
              productId: line.productId,
              quantity: line.quantity,
              unitPrice: toMoney(line.unitPrice),
            },
          });
          saleItems.push(item);
        }

        for (const item of saleItems) {
          await applyFifoForSaleItem(tx, sale, item, skuById);
        }

        return sale.id;
      });
    }
  } catch (err) {
    if (err instanceof InsufficientStockError) {
      const sku = skuById.get(err.productId) ?? err.productId;
      throw new InsufficientStockBusinessError({
        sku,
        productId: err.productId,
        requested: err.requested,
        available: err.available,
      });
    }
    throw err;
  }

  const dto = await findSaleById(saleId);
  if (!dto) throw new Error('sale not found after create');
  return { sale: dto, status: 201 };
}

type SaleRow = { id: string; marketplace: Marketplace; soldAt: Date };

async function applyFifoForSaleItem(
  tx: Prisma.TransactionClient,
  sale: SaleRow,
  item: { id: string; productId: string; quantity: number; unitPrice: Prisma.Decimal },
  skuById: Map<string, string>,
): Promise<void> {
  const lotsDb = await tx.inventoryLot.findMany({ where: { productId: item.productId } });
  const domainLots: FifoLot[] = lotsDb.map((l) => ({
    id: l.id,
    productId: l.productId,
    receivedAt: l.receivedAt,
    quantityRemaining: l.quantityRemaining,
    unitCost: money(l.unitCost.toString()),
  }));

  let consumptions;
  let totalCogs;
  try {
    ({ consumptions, totalCogs } = consumeFifo(domainLots, item.quantity, item.productId));
  } catch (e) {
    if (e instanceof InsufficientStockError) {
      const sku = skuById.get(item.productId) ?? item.productId;
      throw new InsufficientStockBusinessError({
        sku,
        productId: item.productId,
        requested: e.requested,
        available: e.available,
      });
    }
    throw e;
  }

  for (const line of consumptions) {
    await tx.fifoConsumption.create({
      data: {
        saleItemId: item.id,
        lotId: line.lotId,
        quantity: line.quantity,
        unitCost: toMoney(line.unitCost.toString()),
        amount: toMoney(line.amount.toString()),
      },
    });
  }
  for (const lot of domainLots) {
    await tx.inventoryLot.update({
      where: { id: lot.id },
      data: { quantityRemaining: lot.quantityRemaining },
    });
  }

  const drafts = buildSaleFinancialEntries({
    saleId: sale.id,
    occurredAt: sale.soldAt,
    productId: item.productId,
    marketplace: sale.marketplace,
    quantity: item.quantity,
    unitPrice: money(item.unitPrice.toString()),
    cogsAmount: money(totalCogs.toString()),
    saleItemId: item.id,
  });

  for (const d of drafts) {
    await tx.financialTransaction.create({
      data: {
        type: d.type,
        amount: toMoney(d.amount.toString()),
        occurredAt: d.occurredAt,
        productId: d.productId,
        marketplace: d.marketplace as Marketplace,
        saleId: d.saleId,
        sourceType: d.sourceType,
        sourceId: d.sourceId,
      },
    });
  }
}

/** Inline FIFO только для строк продажи одного товара (не backdated по шкале продаж). */
async function applyInlineFifoForSale(saleId: string, productId: string): Promise<void> {
  const sale = await prisma.sale.findUniqueOrThrow({ where: { id: saleId } });
  const items = await prisma.saleItem.findMany({ where: { saleId, productId } });
  const products = await prisma.product.findMany({
    where: { id: { in: [productId] } },
    select: { id: true, sku: true },
  });
  const skuById = new Map(products.map((p) => [p.id, p.sku]));

  await prisma.$transaction(async (tx) => {
    for (const item of items) {
      await applyFifoForSaleItem(tx, sale, item, skuById);
    }
  });
}