import { execSync } from 'node:child_process';
import path from 'node:path';
import Decimal from 'decimal.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { aggregatePeriodMetrics, money } from '@/domain/finance/aggregates';
import { prisma } from '@/infrastructure/prisma/client';
import { recalculateAllProductsFromEpoch } from '@/infrastructure/recalc/recalculateProductFromDate';

const root = path.resolve(__dirname, '..');
const periodFrom = new Date('2025-11-30T21:00:00.000Z');
const periodTo = new Date('2025-12-07T20:59:59.999Z');

async function loadPeriodMetrics() {
  const saleItems = await prisma.saleItem.findMany({
    where: { sale: { soldAt: { gte: periodFrom, lte: periodTo } } },
    select: { quantity: true, unitPrice: true },
  });
  const cogsAgg = await prisma.fifoConsumption.aggregate({
    _sum: { amount: true },
    where: {
      saleItem: { sale: { soldAt: { gte: periodFrom, lte: periodTo } } },
    },
  });
  const expAgg = await prisma.expense.aggregate({
    _sum: { amount: true },
    where: { occurredAt: { gte: periodFrom, lte: periodTo } },
  });
  const lots = await prisma.inventoryLot.findMany({
    select: { quantityRemaining: true, unitCost: true },
  });
  const inventoryValue = lots.reduce(
    (s, l) => s.plus(money(l.unitCost.toString()).mul(l.quantityRemaining)),
    new Decimal(0),
  );

  return aggregatePeriodMetrics({
    sales: saleItems.map((si) => ({
      quantity: si.quantity,
      unitPrice: money(si.unitPrice.toString()),
    })),
    cogsTotal: money(cogsAgg._sum.amount?.toString() ?? '0'),
    expensesTotal: money(expAgg._sum.amount?.toString() ?? '0'),
    inventoryValue,
  });
}

beforeAll(async () => {
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = 'postgresql://expim:expim@localhost:5433/expim?schema=public';
  }
  execSync('npx prisma migrate deploy', { cwd: root, stdio: 'inherit' });
  execSync('npm run seed', { cwd: root, stdio: 'inherit' });
  await recalculateAllProductsFromEpoch();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('D03 finance seed oracles', () => {
  it('A03.5 — агрегаты seed 01–07.12', async () => {
    // @acceptance A03.5
    const m = await loadPeriodMetrics();
    expect(m.revenue.toNumber()).toBeCloseTo(6900, 2);
    expect(m.cogs.toNumber()).toBeCloseTo(4000, 2);
    expect(m.expenses.toNumber()).toBeCloseTo(1290, 2);
    expect(m.netProfit.toNumber()).toBeCloseTo(1610, 2);
    expect(m.marginPercent.toNumber()).toBeCloseTo(23.33, 2);
    expect(m.inventoryValue.toNumber()).toBeCloseTo(2800, 2);
  });

  it('A03.7 — маржа 0% без NaN при пустых продажах', () => {
    // @acceptance A03.7
    const m = aggregatePeriodMetrics({
      sales: [],
      cogsTotal: money(0),
      expensesTotal: money(0),
      inventoryValue: money(0),
    });
    expect(m.marginPercent.toNumber()).toBe(0);
    expect(Number.isNaN(m.marginPercent.toNumber())).toBe(false);
  });
});