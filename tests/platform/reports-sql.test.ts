import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GET as getMpReport } from '@/app/api/reports/marketplaces/route';
import { GET as getProductReport } from '@/app/api/reports/products/route';
import { prisma } from '@/infrastructure/prisma/client';
import { recalculateAllProductsFromEpoch } from '@/infrastructure/recalc/recalculateProductFromDate';
import { runReportsSql } from '../../scripts/run-reports-sql';

const root = path.resolve(__dirname, '../..');
const from = '2025-12-01';
const to = '2025-12-07';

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

function num(v: string | undefined): number {
  return Number(v ?? 0);
}

describe('queries/reports.sql', () => {
  it('A11.1 — отчёт 01–07.12: товары и МП с маржой', async () => {
    // @acceptance A11.1
    const sql = await runReportsSql(from, to);
    expect(sql.products.length).toBeGreaterThanOrEqual(2);
    const skuA = sql.products.find((r) => r.sku === 'SKU-A');
    const skuB = sql.products.find((r) => r.sku === 'SKU-B');
    expect(skuA).toBeDefined();
    expect(skuB).toBeDefined();
    expect(num(skuA!.margin_percent)).toBeGreaterThan(0);
    expect(sql.marketplaces.map((r) => r.marketplace).sort()).toEqual(['OZON', 'WB']);
    expect(num(sql.marketplaces[0].margin_percent)).toBeGreaterThanOrEqual(0);
  });

  it('A11.6 — SQL vs API: расхождение ≤ 0.01', async () => {
    // @acceptance A11.6
    const sql = await runReportsSql(from, to);
    const apiProducts = await getProductReport(
      new Request(`http://localhost/api/reports/products?from=${from}&to=${to}`),
    );
    const apiMp = await getMpReport(
      new Request(`http://localhost/api/reports/marketplaces?from=${from}&to=${to}`),
    );
    const prodBody = (await apiProducts.json()) as {
      rows: Array<{ sku: string; revenue: string; cogs: string; expenses: string; netProfit: string }>;
    };
    const mpBody = (await apiMp.json()) as {
      rows: Array<{ marketplace: string; revenue: string; cogs: string; expenses: string; netProfit: string }>;
    };

    for (const apiRow of prodBody.rows) {
      const sqlRow = sql.products.find((r) => r.sku === apiRow.sku);
      expect(sqlRow).toBeDefined();
      expect(Math.abs(num(sqlRow!.revenue) - num(apiRow.revenue))).toBeLessThanOrEqual(0.01);
      expect(Math.abs(num(sqlRow!.cogs) - num(apiRow.cogs))).toBeLessThanOrEqual(0.01);
      expect(Math.abs(num(sqlRow!.expenses) - num(apiRow.expenses))).toBeLessThanOrEqual(0.01);
      expect(Math.abs(num(sqlRow!.net_profit) - num(apiRow.netProfit))).toBeLessThanOrEqual(0.01);
    }

    for (const apiRow of mpBody.rows) {
      const sqlRow = sql.marketplaces.find((r) => r.marketplace === apiRow.marketplace);
      expect(sqlRow).toBeDefined();
      expect(Math.abs(num(sqlRow!.revenue) - num(apiRow.revenue))).toBeLessThanOrEqual(0.01);
      expect(Math.abs(num(sqlRow!.net_profit) - num(apiRow.netProfit))).toBeLessThanOrEqual(0.01);
    }
  });

  it('A11.4 — README содержит шаги локального запуска', () => {
    // @acceptance A11.4
    const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
    expect(readme).toMatch(/docker compose up -d db/);
    expect(readme).toMatch(/prisma migrate deploy/);
    expect(readme).toMatch(/npm run seed/);
    expect(readme).toMatch(/npm run dev/);
    expect(readme).toMatch(/SKIP_API_AUTH/);
  });

  it('A11.5 — workflow CI: lint, test и build', () => {
    // @acceptance A11.5
    const workflow = fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
    expect(workflow).toMatch(/npm run lint/);
    expect(workflow).toMatch(/npm test/);
    expect(workflow).toMatch(/npm run build/);
    expect(workflow).not.toMatch(/```/);
  });
});