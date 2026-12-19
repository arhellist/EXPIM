import { execSync } from 'node:child_process';
import path from 'node:path';
import { Prisma } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '@/infrastructure/prisma/client';
import { SEED_CATALOG } from '../../prisma/seedCatalog';
import { ensureTestDatabase } from '../helpers/ensureTestDatabase';

const root = path.resolve(__dirname, '../..');
const periodFrom = new Date('2025-11-30T21:00:00.000Z'); // 2025-12-01 MSK
const periodTo = new Date('2025-12-07T20:59:59.999Z'); // конец 07.12 MSK

function sumRevenue(items: { quantity: number; unitPrice: Prisma.Decimal }[]): number {
  return items.reduce((acc, row) => acc + row.quantity * Number(row.unitPrice), 0);
}

function inventoryValue(): Promise<number> {
  return prisma.inventoryLot
    .findMany({ select: { quantityRemaining: true, unitCost: true } })
    .then((lots) => lots.reduce((s, l) => s + l.quantityRemaining * Number(l.unitCost), 0));
}

/** Оракул §12 — только товары сценария (термокружка + лопатки). */
const SCENARIO_INVENTORY_SKUS = [
  SEED_CATALOG.products.thermos.sku,
  SEED_CATALOG.products.spatulas.sku,
];

function scenarioInventoryValue(): Promise<number> {
  return prisma.inventoryLot
    .findMany({
      where: { product: { sku: { in: SCENARIO_INVENTORY_SKUS } } },
      select: { quantityRemaining: true, unitCost: true },
    })
    .then((lots) => lots.reduce((s, l) => s + l.quantityRemaining * Number(l.unitCost), 0));
}

beforeAll(async () => {
  await ensureTestDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('D02 seed oracles', () => {
  it('A02.1 — выручка периода 6900', async () => {
    // @acceptance A02.1
    const items = await prisma.saleItem.findMany({
      where: { sale: { soldAt: { gte: periodFrom, lte: periodTo } } },
      select: { quantity: true, unitPrice: true },
    });
    expect(sumRevenue(items)).toBeCloseTo(6900, 2);
  });

  it('A02.2 — расходы 1290', async () => {
    // @acceptance A02.2
    const agg = await prisma.expense.aggregate({
      _sum: { amount: true },
      where: { occurredAt: { gte: periodFrom, lte: periodTo } },
    });
    expect(Number(agg._sum.amount)).toBeCloseTo(1290, 2);
  });

  it('A02.3 — стоимость остатков core §12 = 2800', async () => {
    // @acceptance A02.3
    expect(await scenarioInventoryValue()).toBeCloseTo(2800, 2);
    expect(await inventoryValue()).toBeGreaterThan(2800);
    const bulkWithStock = await prisma.inventoryLot.count({
      where: { quantityRemaining: { gt: 0 }, product: { sku: { startsWith: 'EXP-STD-' } } },
    });
    expect(bulkWithStock).toBeGreaterThan(200);
  });

  it('A02.4 — лоты термокружки: партии 800 и 1000', async () => {
    // @acceptance A02.4
    const productA = await prisma.product.findUniqueOrThrow({
      where: { sku: SEED_CATALOG.products.thermos.sku },
    });
    const lots = await prisma.inventoryLot.findMany({
      where: { productId: productA.id },
      orderBy: { receivedAt: 'asc' },
    });
    expect(lots).toHaveLength(2);
    expect(Number(lots[0].unitCost)).toBe(800);
    expect(Number(lots[1].unitCost)).toBe(1000);
    expect(lots[1].quantityRemaining).toBe(1);
  });

  it('A02.5 — migrate deploy на чистой схеме', () => {
    // @acceptance A02.5
    expect(() => execSync('npx prisma migrate deploy', { cwd: root, stdio: 'pipe' })).not.toThrow();
  });

  it('A02.6 — маппинги МП', async () => {
    // @acceptance A02.6
    const ids = await prisma.marketplaceProductMapping.findMany({
      select: { externalProductId: true },
    });
    const set = new Set(ids.map((r) => r.externalProductId));
    expect(set.has(SEED_CATALOG.marketplaceIds.ozonThermos)).toBe(true);
    expect(set.has(SEED_CATALOG.marketplaceIds.wbThermos)).toBe(true);
    expect(set.has(SEED_CATALOG.marketplaceIds.ozonSpatulas)).toBe(true);
  });

  it('A02.7 — повторный seed без дублей SKU', async () => {
    // @acceptance A02.7
    execSync('npm run seed', { cwd: root, stdio: 'pipe' });
    const count = await prisma.product.count();
    expect(count).toBe(250);
    const mappings = await prisma.marketplaceProductMapping.count();
    expect(mappings).toBe(3);
  });
});