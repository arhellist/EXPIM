import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GET, POST } from '@/app/api/purchases/route';
import { prisma } from '@/infrastructure/prisma/client';
import { SEED_CATALOG } from '../../prisma/seedCatalog';
import { ensureTestDatabase } from '../helpers/ensureTestDatabase';

const msk = (ymd: string) => `${ymd}T00:00:00+03:00`;

beforeAll(async () => {
  await ensureTestDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

function postPurchase(body: unknown) {
  return POST(
    new Request('http://localhost/api/purchases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  );
}

function getPurchases(page?: number) {
  const q = page ? `?page=${page}` : '';
  return GET(new Request(`http://localhost/api/purchases${q}`));
}

describe('POST /api/purchases', () => {
  it('A04.1 — создаёт лот с qty=2', async () => {
    // @acceptance A04.1
    const product = await prisma.product.findUniqueOrThrow({ where: { sku: SEED_CATALOG.products.spatulas.sku } });
    const res = await postPurchase({
      receivedAt: msk('2025-12-10'),
      documentNumber: 'API-A04-1',
      items: [{ productId: product.id, quantity: 2, unitCost: 500 }],
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as { items: Array<{ lot: { quantityInitial: number; quantityRemaining: number } }> };
    expect(body.items[0].lot.quantityInitial).toBe(2);
    expect(body.items[0].lot.quantityRemaining).toBe(2);
  });

  it('A04.2 — GET список содержит документ', async () => {
    // @acceptance A04.2
    let found = false;
    for (let page = 1; page <= 30 && !found; page++) {
      const res = await getPurchases(page);
      expect(res.status).toBe(200);
      const data = (await res.json()) as { items: Array<{ documentNumber: string | null }> };
      if (data.items.some((r) => r.documentNumber === 'API-A04-1')) found = true;
      if (data.items.length === 0) break;
    }
    expect(found).toBe(true);
  });

  it('A04.3 — quantity 0 → 400', async () => {
    // @acceptance A04.3
    const product = await prisma.product.findUniqueOrThrow({ where: { sku: SEED_CATALOG.products.spatulas.sku } });
    const res = await postPurchase({
      receivedAt: msk('2025-12-11'),
      items: [{ productId: product.id, quantity: 0, unitCost: 100 }],
    });
    expect(res.status).toBe(400);
    const err = (await res.json()) as { error: { code: string } };
    expect(err.error.code).toBe('VALIDATION_ERROR');
  });

  it('A04.4 — unknown productId → 400 с code', async () => {
    // @acceptance A04.4
    const res = await postPurchase({
      receivedAt: msk('2025-12-11'),
      items: [{ productId: 'nonexistent-product-id', quantity: 1, unitCost: 100 }],
    });
    expect(res.status).toBe(400);
    const err = (await res.json()) as { error: { code: string } };
    expect(err.error.code).toBe('PRODUCT_NOT_FOUND');
  });

  it('A04.5 — backdated receipt пересчитывает FIFO без дублей', async () => {
    // @acceptance A04.5
    const productA = await prisma.product.findUniqueOrThrow({ where: { sku: SEED_CATALOG.products.thermos.sku } });
    const before = await prisma.fifoConsumption.count({
      where: { saleItem: { productId: productA.id } },
    });

    const res = await postPurchase({
      receivedAt: msk('2025-11-28'),
      documentNumber: 'API-A04-5-backdate',
      items: [{ productId: productA.id, quantity: 1, unitCost: 900 }],
    });
    expect(res.status).toBe(201);

    const after = await prisma.fifoConsumption.count({
      where: { saleItem: { productId: productA.id } },
    });
    expect(after).toBe(before);

    const dup = await prisma.$queryRaw<{ cnt: bigint }[]>`
      SELECT COUNT(*) - COUNT(DISTINCT ("saleItemId", "lotId")) as cnt
      FROM "FifoConsumption" fc
      JOIN "SaleItem" si ON si.id = fc."saleItemId"
      WHERE si."productId" = ${productA.id}
    `;
    expect(Number(dup[0]?.cnt ?? 0)).toBe(0);
  });

  it('A04.6 — audit_log PURCHASE_CREATED', async () => {
    // @acceptance A04.6
    const product = await prisma.product.findUniqueOrThrow({ where: { sku: SEED_CATALOG.products.spatulas.sku } });
    const res = await postPurchase({
      receivedAt: msk('2025-12-12'),
      documentNumber: 'API-A04-6-audit',
      items: [{ productId: product.id, quantity: 1, unitCost: 400 }],
    });
    expect(res.status).toBe(201);
    const created = (await res.json()) as { id: string };
    const log = await prisma.auditLog.findFirst({
      where: {
        entityType: 'PurchaseReceipt',
        entityId: created.id,
        action: 'PURCHASE_CREATED',
      },
    });
    expect(log).not.toBeNull();
  });
});