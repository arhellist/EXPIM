import { Prisma } from '@prisma/client';
import type { Marketplace } from '@prisma/client';
import { buildExpenseFinancialEntry, money } from '@/domain/finance/aggregates';
import { adapterForMarketplace, MockAdapterError } from '@/infrastructure/marketplace/MockMarketplaceAdapters';
import type { MarketplaceSyncBundle, MockSaleLine, SyncJobStats } from '@/infrastructure/marketplace/types';
import { prisma } from '@/infrastructure/prisma/client';
import {
  createSale,
  InsufficientStockBusinessError,
  SaleValidationError,
} from '@/infrastructure/services/createSale';
import {
  createReturn,
  ReturnConflictError,
  ReturnValidationError,
} from '@/infrastructure/services/createReturn';
import type { MockReturnLine } from '@/infrastructure/marketplace/types';

const toMoney = (value: string) => new Prisma.Decimal(money(value).toFixed(2));

export class MarketplaceSyncError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status = 500, details?: unknown) {
    super(message);
    this.name = 'MarketplaceSyncError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

/** Суммарный спрос по товарам для dry-run остатков до вызова createSale. */
async function validateStockForSales(sales: MockSaleLine[], marketplace: Marketplace): Promise<void> {
  const qtyByProduct = new Map<string, number>();

  for (const line of sales) {
    const mapping = await prisma.marketplaceProductMapping.findUnique({
      where: { marketplace_externalProductId: { marketplace, externalProductId: line.externalProductId } },
    });
    if (!mapping) {
      throw new MarketplaceSyncError('MAPPING_NOT_FOUND', `Нет сопоставления ${line.externalProductId}`, 400, {
        externalProductId: line.externalProductId,
      });
    }
    qtyByProduct.set(mapping.productId, (qtyByProduct.get(mapping.productId) ?? 0) + line.quantity);
  }

  for (const [productId, need] of Array.from(qtyByProduct.entries())) {
    const product = await prisma.product.findUniqueOrThrow({ where: { id: productId }, select: { sku: true } });
    const lots = await prisma.inventoryLot.findMany({ where: { productId } });
    const available = lots.reduce((s, l) => s + l.quantityRemaining, 0);
    if (available < need) {
      throw new MarketplaceSyncError('INSUFFICIENT_STOCK', 'Insufficient stock for sync', 409, {
        sku: product.sku,
        productId,
        requested: need,
        available,
      });
    }
  }
}

async function saleExists(marketplace: Marketplace, externalSaleId: string): Promise<boolean> {
  const row = await prisma.sale.findFirst({ where: { marketplace, externalSaleId } });
  return row !== null;
}

async function resolveProductId(
  marketplace: Marketplace,
  externalProductId: string,
): Promise<{ productId: string }> {
  const mapping = await prisma.marketplaceProductMapping.findUnique({
    where: { marketplace_externalProductId: { marketplace, externalProductId } },
  });
  if (!mapping) {
    throw new MarketplaceSyncError('MAPPING_NOT_FOUND', `Нет сопоставления ${externalProductId}`, 400, {
      externalProductId,
    });
  }
  return { productId: mapping.productId };
}

async function upsertSyncedReturn(
  marketplace: Marketplace,
  line: MockReturnLine,
  stats: SyncJobStats,
): Promise<void> {
  const idempotencyKey = `sync:RETURN:${marketplace}:${line.externalReturnId}`;
  const sale = await prisma.sale.findFirst({
    where: { marketplace, externalSaleId: line.externalSaleId },
    include: {
      items: {
        include: {
          product: {
            include: {
              mappings: {
                where: { marketplace, externalProductId: line.externalProductId },
              },
            },
          },
        },
      },
    },
  });
  if (!sale) {
    throw new MarketplaceSyncError('SALE_NOT_FOUND', `Продажа ${line.externalSaleId} не найдена для возврата`, 400);
  }

  const saleItem = sale.items.find((i) => i.product.mappings.length > 0 && i.quantity >= line.quantity);
  if (!saleItem) {
    throw new MarketplaceSyncError('SALE_ITEM_NOT_FOUND', 'Строка продажи для возврата не найдена', 400);
  }

  const existing = await prisma.return.findUnique({ where: { idempotencyKey } });
  if (existing) {
    stats.returnsSkipped += 1;
    return;
  }

  try {
    await createReturn({
      saleItemId: saleItem.id,
      quantity: line.quantity,
      amount: Number(line.amount),
      returnedAt: new Date(line.returnedAt),
      idempotencyKey,
    });
    stats.returnsCreated += 1;
  } catch (e) {
    if (e instanceof ReturnValidationError || e instanceof ReturnConflictError) {
      throw new MarketplaceSyncError(e.code, e.message, e.status, e.details);
    }
    throw e;
  }
}

async function upsertSyncedExpense(
  marketplace: Marketplace,
  line: MarketplaceSyncBundle['expenses'][number],
  stats: SyncJobStats,
): Promise<void> {
  const marker = `ext:${line.externalExpenseId}`;
  const existing = await prisma.expense.findFirst({ where: { description: marker } });
  if (existing) {
    stats.expensesSkipped += 1;
    return;
  }

  const sale = await prisma.sale.findFirst({
    where: { marketplace, externalSaleId: line.externalSaleId },
    select: { id: true },
  });
  if (!sale) {
    throw new MarketplaceSyncError('SALE_NOT_FOUND', `Продажа ${line.externalSaleId} не найдена для расхода`, 400);
  }

  let productId: string | undefined;
  if (line.externalProductId) {
    productId = (await resolveProductId(marketplace, line.externalProductId)).productId;
  }

  await prisma.$transaction(async (tx) => {
    const expense = await tx.expense.create({
      data: {
        type: line.type,
        amount: toMoney(line.amount),
        occurredAt: new Date(line.occurredAt),
        marketplace,
        productId,
        saleId: sale.id,
        description: marker,
      },
    });
    const draft = buildExpenseFinancialEntry({
      expenseId: expense.id,
      amount: money(line.amount),
      occurredAt: expense.occurredAt,
      productId: productId ?? undefined,
      marketplace,
      saleId: sale.id,
    });
    await tx.financialTransaction.create({
      data: {
        type: draft.type,
        amount: toMoney(draft.amount.toString()),
        occurredAt: draft.occurredAt,
        productId: draft.productId,
        marketplace: draft.marketplace as Marketplace,
        saleId: draft.saleId,
        sourceType: draft.sourceType,
        sourceId: draft.sourceId,
      },
    });
  });
  stats.expensesCreated += 1;
}

/** Откат продаж, созданных в текущем job, если обработка payload прервалась. */
async function rollbackSales(saleIds: string[]): Promise<void> {
  if (!saleIds.length) return;
  await prisma.$transaction(async (tx) => {
    for (const saleId of saleIds) {
      await tx.financialTransaction.deleteMany({ where: { saleId } });
      await tx.fifoConsumption.deleteMany({ where: { saleItem: { saleId } } });
      await tx.expense.deleteMany({ where: { saleId } });
      await tx.saleItem.deleteMany({ where: { saleId } });
      await tx.sale.delete({ where: { id: saleId } });
    }
  });
}

async function processBundle(
  marketplace: Marketplace,
  bundle: MarketplaceSyncBundle,
  stats: SyncJobStats,
): Promise<string[]> {
  const createdSaleIds: string[] = [];
  const pendingSales: MockSaleLine[] = [];
  for (const line of bundle.sales) {
    if (await saleExists(marketplace, line.externalSaleId)) continue;
    pendingSales.push(line);
  }
  stats.salesSkipped = bundle.sales.length - pendingSales.length;

  if (pendingSales.length > 0) {
    await validateStockForSales(pendingSales, marketplace);
  }

  try {
    for (const line of bundle.sales) {
      if (await saleExists(marketplace, line.externalSaleId)) continue;
      const { productId } = await resolveProductId(marketplace, line.externalProductId);
      const idempotencyKey = `sync:${marketplace}:${line.externalSaleId}`;
      const { sale } = await createSale({
        marketplace,
        soldAt: new Date(line.soldAt),
        externalSaleId: line.externalSaleId,
        idempotencyKey,
        items: [{ productId, quantity: line.quantity, unitPrice: Number(line.unitPrice) }],
      });
      createdSaleIds.push(sale.id);
      stats.salesCreated += 1;
    }

    for (const expense of bundle.expenses) {
      await upsertSyncedExpense(marketplace, expense, stats);
    }

    for (const line of bundle.returns) {
      await upsertSyncedReturn(marketplace, line, stats);
    }
  } catch (e) {
    await rollbackSales(createdSaleIds);
    throw e;
  }

  return createdSaleIds;
}

export type SyncResult = {
  jobId: string;
  payloadId: string;
  status: 'COMPLETED' | 'FAILED';
  stats?: SyncJobStats;
  error?: { code: string; message: string };
};

/** Mock-синхронизация: raw payload → job → идемпотентный upsert продаж и расходов через createSale. */
export async function runMarketplaceSync(marketplace: Marketplace): Promise<SyncResult> {
  const adapter = adapterForMarketplace(marketplace);
  let bundle: MarketplaceSyncBundle | null = null;
  let fetchError: MockAdapterError | null = null;

  try {
    bundle = await adapter.fetchBundle();
  } catch (e) {
    if (e instanceof MockAdapterError) fetchError = e;
    else throw e;
  }

  const rawRecord = await prisma.marketplaceRawPayload.create({
    data: {
      marketplace,
      payload: (bundle ?? { fetchError: fetchError?.message ?? 'unknown' }) as Prisma.InputJsonValue,
      status: fetchError ? 'FAILED' : 'RECEIVED',
      processedAt: fetchError ? new Date() : undefined,
    },
  });

  const job = await prisma.marketplaceSyncJob.create({
    data: {
      marketplace,
      jobType: 'MOCK_SYNC',
      status: fetchError ? 'FAILED' : 'RUNNING',
      finishedAt: fetchError ? new Date() : undefined,
      stats: fetchError ? { error: fetchError.message } : undefined,
    },
  });

  if (fetchError) {
    return {
      jobId: job.id,
      payloadId: rawRecord.id,
      status: 'FAILED',
      error: { code: fetchError.code, message: fetchError.message },
    };
  }

  const stats: SyncJobStats = {
    salesCreated: 0,
    salesSkipped: 0,
    expensesCreated: 0,
    expensesSkipped: 0,
    returnsCreated: 0,
    returnsSkipped: 0,
  };

  try {
    if (!bundle) throw new MarketplaceSyncError('INTERNAL_ERROR', 'Пустой bundle после fetch');
    await processBundle(marketplace, bundle, stats);
    await prisma.$transaction([
      prisma.marketplaceRawPayload.update({
        where: { id: rawRecord.id },
        data: { status: 'PROCESSED', processedAt: new Date() },
      }),
      prisma.marketplaceSyncJob.update({
        where: { id: job.id },
        data: { status: 'COMPLETED', finishedAt: new Date(), stats: stats as unknown as Prisma.InputJsonValue },
      }),
    ]);
    return { jobId: job.id, payloadId: rawRecord.id, status: 'COMPLETED', stats };
  } catch (e) {
    const err =
      e instanceof SaleValidationError
        ? { code: e.code, message: e.message }
        : e instanceof InsufficientStockBusinessError
          ? { code: e.code, message: e.message }
          : e instanceof MarketplaceSyncError
            ? { code: e.code, message: e.message }
            : { code: 'SYNC_FAILED', message: e instanceof Error ? e.message : 'Sync failed' };

    await prisma.$transaction([
      prisma.marketplaceRawPayload.update({
        where: { id: rawRecord.id },
        data: { status: 'FAILED', processedAt: new Date() },
      }),
      prisma.marketplaceSyncJob.update({
        where: { id: job.id },
        data: {
          status: 'FAILED',
          finishedAt: new Date(),
          stats: { ...stats, error: err } as unknown as Prisma.InputJsonValue,
        },
      }),
    ]);

    return {
      jobId: job.id,
      payloadId: rawRecord.id,
      status: 'FAILED',
      stats,
      error: err,
    };
  }
}

export async function listIntegrationJobs() {
  const [jobs, payloads] = await Promise.all([
    prisma.marketplaceSyncJob.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.marketplaceRawPayload.findMany({ orderBy: { receivedAt: 'desc' }, take: 50 }),
  ]);
  return { jobs, payloads };
}