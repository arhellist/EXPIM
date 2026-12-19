import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GET, POST } from '@/app/api/returns/route';
import { GET as getDashboard } from '@/app/api/dashboard/route';
import { prisma } from '@/infrastructure/prisma/client';
import { SEED_CATALOG } from '../../prisma/seedCatalog';
import { ensureTestDatabase } from '../helpers/ensureTestDatabase';

beforeAll(async () => {
  await ensureTestDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

function postReturn(body: unknown) {
  return POST(
    new Request('http://localhost/api/returns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  );
}

describe('/api/returns', () => {
  it('P1.2 — возврат уменьшает KPI выручки', async () => {
    // @acceptance P1.2 UC11
    const product = await prisma.product.findUniqueOrThrow({ where: { sku: SEED_CATALOG.products.spatulas.sku } });
    const { POST: postSale } = await import('@/app/api/sales/route');
    const saleRes = await postSale(
      new Request('http://localhost/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          marketplace: 'OZON',
          soldAt: '2025-12-15T00:00:00+03:00',
          externalSaleId: 'return-p12-sale',
          items: [{ productId: product.id, quantity: 1, unitPrice: 1500 }],
        }),
      }),
    );
    expect(saleRes.status).toBe(201);
    const sale = (await saleRes.json()) as { items: Array<{ id: string }> };
    const saleItemId = sale.items[0]!.id;

    const dashBefore = await getDashboard(
      new Request('http://localhost/api/dashboard?from=2025-12-15&to=2025-12-15'),
    );
    const kpiBefore = (await dashBefore.json()) as { kpi: { revenue: string } };

    const res = await postReturn({
      saleItemId,
      quantity: 1,
      amount: 1500,
      returnedAt: '2025-12-15',
      idempotencyKey: 'test-return-p12',
    });
    expect(res.status).toBe(201);

    const dashAfter = await getDashboard(
      new Request('http://localhost/api/dashboard?from=2025-12-15&to=2025-12-15'),
    );
    const kpiAfter = (await dashAfter.json()) as { kpi: { revenue: string } };
    expect(Number(kpiAfter.kpi.revenue)).toBe(Number(kpiBefore.kpi.revenue) - 1500);
  });

  it('P1.3 — повтор idempotencyKey 200', async () => {
    const existing = await prisma.return.findUnique({ where: { idempotencyKey: 'test-return-p12' } });
    expect(existing).toBeTruthy();
    const res = await postReturn({
      saleItemId: existing!.saleItemId,
      quantity: 1,
      amount: 1500,
      returnedAt: '2025-12-15',
      idempotencyKey: 'test-return-p12',
    });
    expect(res.status).toBe(200);
  });

  it('P1.4 — GET список', async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { items: unknown[] };
    expect(body.items.length).toBeGreaterThan(0);
  });
});