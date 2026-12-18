import { execSync } from 'node:child_process';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GET, POST } from '@/app/api/sales/route';
import { prisma } from '@/infrastructure/prisma/client';
import { recalculateAllProductsFromEpoch } from '@/infrastructure/recalc/recalculateProductFromDate';

const root = path.resolve(__dirname, '../..');
const msk = (ymd: string) => `${ymd}T00:00:00+03:00`;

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

function postSale(body: unknown) {
  return POST(
    new Request('http://localhost/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  );
}

function getSales() {
  return GET(new Request('http://localhost/api/sales'));
}

describe('/api/sales', () => {
  it('A05.1 — POST sale с consumptions', async () => {
    // @acceptance A05.1
    const product = await prisma.product.findUniqueOrThrow({ where: { sku: 'SKU-B' } });
    const res = await postSale({
      marketplace: 'OZON',
      soldAt: msk('2025-12-15'),
      externalSaleId: 'api-a05-1',
      items: [{ productId: product.id, quantity: 1, unitPrice: 1500 }],
    });
    expect(res.status).toBe(201);
    const sale = (await res.json()) as { id: string; items: Array<{ id: string }> };
    const cons = await prisma.fifoConsumption.count({
      where: { saleItemId: sale.items[0].id },
    });
    expect(cons).toBeGreaterThan(0);
  });

  it('A05.2 — нехватка остатка → 409', async () => {
    // @acceptance A05.2
    const product = await prisma.product.findUniqueOrThrow({ where: { sku: 'SKU-B' } });
    const res = await postSale({
      marketplace: 'WB',
      soldAt: msk('2025-12-16'),
      items: [{ productId: product.id, quantity: 500, unitPrice: 1500 }],
    });
    expect(res.status).toBe(409);
    const err = (await res.json()) as { error: { code: string; details: { sku: string } } };
    expect(err.error.code).toBe('INSUFFICIENT_STOCK');
    expect(err.error.details.sku).toBe('SKU-B');
  });

  it('A05.3 — idempotencyKey без дубля sale', async () => {
    // @acceptance A05.3
    const product = await prisma.product.findUniqueOrThrow({ where: { sku: 'SKU-B' } });
    const key = 'idem-a05-3';
    const body = {
      marketplace: 'OZON' as const,
      soldAt: msk('2025-12-17'),
      idempotencyKey: key,
      items: [{ productId: product.id, quantity: 1, unitPrice: 1400 }],
    };
    const before = await prisma.sale.count({ where: { idempotencyKey: key } });
    const r1 = await postSale(body);
    expect([200, 201]).toContain(r1.status);
    const r2 = await postSale(body);
    expect([200, 201]).toContain(r2.status);
    const s1 = (await r1.json()) as { id: string };
    const s2 = (await r2.json()) as { id: string };
    expect(s1.id).toBe(s2.id);
    const after = await prisma.sale.count({ where: { idempotencyKey: key } });
    expect(after - before).toBeLessThanOrEqual(1);
  });

  it('A05.4 — invalid marketplace → 400', async () => {
    // @acceptance A05.4
    const product = await prisma.product.findUniqueOrThrow({ where: { sku: 'SKU-B' } });
    const res = await postSale({
      marketplace: 'AMAZON',
      soldAt: msk('2025-12-17'),
      items: [{ productId: product.id, quantity: 1, unitPrice: 1400 }],
    });
    expect(res.status).toBe(400);
    const err = (await res.json()) as { error: { code: string } };
    expect(err.error.code).toBe('VALIDATION_ERROR');
  });

  it('A05.5 — GET содержит sale', async () => {
    // @acceptance A05.5
    const res = await getSales();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { items: Array<{ externalSaleId: string | null }> };
    expect(data.items.some((s) => s.externalSaleId === 'api-a05-1')).toBe(true);
  });

  it('A05.6 — REVENUE и COGS в financial_transactions', async () => {
    // @acceptance A05.6
    const sale = await prisma.sale.findFirstOrThrow({
      where: { externalSaleId: 'api-a05-1' },
      include: { items: true },
    });
    const itemId = sale.items[0].id;
    const revenue = await prisma.financialTransaction.findFirst({
      where: { type: 'REVENUE', sourceId: itemId },
    });
    const cogs = await prisma.financialTransaction.findFirst({
      where: { type: 'COGS', sourceId: itemId },
    });
    expect(revenue).not.toBeNull();
    expect(cogs).not.toBeNull();
  });

  it('A05.7 — backdated soldAt пересобирает fifo', async () => {
    // @acceptance A05.7
    const productA = await prisma.product.findUniqueOrThrow({ where: { sku: 'SKU-A' } });
    const res = await postSale({
      marketplace: 'OZON',
      soldAt: msk('2025-12-04'),
      externalSaleId: 'api-a05-7-backdate',
      items: [{ productId: productA.id, quantity: 1, unitPrice: 1500 }],
    });
    expect(res.status).toBe(201);

    const sale = await prisma.sale.findFirstOrThrow({
      where: { externalSaleId: 'api-a05-7-backdate' },
      include: { items: true },
    });
    const newCons = await prisma.fifoConsumption.count({
      where: { saleItemId: sale.items[0].id },
    });
    expect(newCons).toBeGreaterThan(0);

    const dup = await prisma.$queryRaw<{ cnt: bigint }[]>`
      SELECT COUNT(*) - COUNT(DISTINCT ("saleItemId", "lotId")) as cnt
      FROM "FifoConsumption" fc
      JOIN "SaleItem" si ON si.id = fc."saleItemId"
      WHERE si."productId" = ${productA.id}
    `;
    expect(Number(dup[0]?.cnt ?? 0)).toBe(0);
  });
});