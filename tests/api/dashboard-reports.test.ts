import { execSync } from 'node:child_process';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GET as getDashboard } from '@/app/api/dashboard/route';
import { GET as getInventory } from '@/app/api/inventory/route';
import { GET as getProducts } from '@/app/api/products/route';
import { GET as getOpDetails } from '@/app/api/operations/[type]/[id]/details/route';
import { GET as getMpReport } from '@/app/api/reports/marketplaces/route';
import { GET as getProductReport } from '@/app/api/reports/products/route';
import { GET as getExpenses } from '@/app/api/expenses/route';
import { prisma } from '@/infrastructure/prisma/client';
import { recalculateAllProductsFromEpoch } from '@/infrastructure/recalc/recalculateProductFromDate';

const root = path.resolve(__dirname, '../..');
const period = 'from=2025-12-01&to=2025-12-07';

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

describe('dashboard & reports API', () => {
  it('A06.1 — dashboard оракулы §12', async () => {
    // @acceptance A06.1
    const res = await getDashboard(new Request(`http://localhost/api/dashboard?${period}`));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { kpi: Record<string, string> };
    expect(Number(body.kpi.revenue)).toBeCloseTo(6900, 2);
    expect(Number(body.kpi.cogs)).toBeCloseTo(4000, 2);
    expect(Number(body.kpi.expenses)).toBeCloseTo(1290, 2);
    expect(Number(body.kpi.netProfit)).toBeCloseTo(1610, 2);
    expect(Number(body.kpi.marginPercent)).toBeCloseTo(23.33, 2);
    expect(Number(body.kpi.inventoryValue)).toBeCloseTo(2800, 2);
  });

  it('A06.2 — dashboard OZON согласован с отчётом', async () => {
    // @acceptance A06.2
    const dashRes = await getDashboard(
      new Request(`http://localhost/api/dashboard?${period}&marketplace=OZON`),
    );
    const mpRes = await getMpReport(new Request(`http://localhost/api/reports/marketplaces?${period}`));
    const dash = (await dashRes.json()) as { kpi: { revenue: string; netProfit: string } };
    const mp = (await mpRes.json()) as {
      rows: Array<{ marketplace: string; revenue: string; netProfit: string }>;
    };
    const ozon = mp.rows.find((r) => r.marketplace === 'OZON');
    expect(ozon).toBeDefined();
    expect(dash.kpi.revenue).toBe(ozon!.revenue);
    expect(dash.kpi.netProfit).toBe(ozon!.netProfit);
  });

  it('A06.3 — reports/products по Товар А/Б', async () => {
    // @acceptance A06.3
    const res = await getProductReport(new Request(`http://localhost/api/reports/products?${period}`));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { rows: Array<{ sku: string; revenue: string }> };
    const skus = body.rows.map((r) => r.sku);
    expect(skus).toContain('SKU-A');
    expect(skus).toContain('SKU-B');
    const a = body.rows.find((r) => r.sku === 'SKU-A');
    expect(Number(a?.revenue)).toBeCloseTo(4500, 2);
  });

  it('A06.4 — reports/marketplaces Ozon+WB', async () => {
    // @acceptance A06.4
    const res = await getMpReport(new Request(`http://localhost/api/reports/marketplaces?${period}`));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { rows: Array<{ marketplace: string }> };
    const mps = body.rows.map((r) => r.marketplace).sort();
    expect(mps).toEqual(['OZON', 'WB']);
  });

  it('A06.5 — inventory стоимость 2800', async () => {
    // @acceptance A06.5
    const res = await getInventory();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { totalValue: string };
    expect(Number(body.totalValue)).toBeCloseTo(2800, 2);
  });

  it('A06.6 — drill-down sale fifo + revenue + expenses', async () => {
    // @acceptance A06.6
    const sale = await prisma.sale.findFirstOrThrow({
      where: { externalSaleId: 'seed-ozon-a-20251205' },
    });
    const res = await getOpDetails(
      new Request(`http://localhost/api/operations/sale/${sale.id}/details`),
      { params: { type: 'sale', id: sale.id } },
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      items: Array<{ fifo: unknown[]; revenue: string }>;
      expenses: unknown[];
    };
    expect(body.items[0].fifo.length).toBeGreaterThan(0);
    expect(Number(body.items[0].revenue)).toBeCloseTo(3000, 2);
    expect(body.expenses.length).toBeGreaterThan(0);
  });

  it('A06.7 — from>to → 400', async () => {
    // @acceptance A06.7
    const res = await getDashboard(new Request('http://localhost/api/dashboard?from=2025-12-10&to=2025-12-01'));
    expect(res.status).toBe(400);
    const err = (await res.json()) as { error: { code: string } };
    expect(err.error.code).toBe('VALIDATION_ERROR');
  });

  it('A06.8 — products mappings OZON-A-001', async () => {
    // @acceptance A06.8
    const res = await getProducts();
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      products: Array<{ mappings: Array<{ externalProductId: string }> }>;
    };
    const ids = body.products.flatMap((p) => p.mappings.map((m) => m.externalProductId));
    expect(ids).toContain('OZON-A-001');
  });

  it('GET /api/expenses — строки расходов как в about.txt', async () => {
    const res = await getExpenses();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { items: Array<{ productName: string; commission: string }> };
    expect(body.items.some((r) => r.productName === 'Товар А' && Number(r.commission) === 300)).toBe(true);
    expect(body.items.length).toBeGreaterThanOrEqual(3);
  });
});