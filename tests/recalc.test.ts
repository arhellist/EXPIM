import { execSync } from 'node:child_process';
import path from 'node:path';
import { Prisma } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '@/infrastructure/prisma/client';
import {
  recalculateAllProductsFromEpoch,
  recalculateProductFromDate,
} from '@/infrastructure/recalc/recalculateProductFromDate';

const root = path.resolve(__dirname, '..');
const msk = (ymd: string) => new Date(`${ymd}T00:00:00+03:00`);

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

describe('recalculateProductFromDate', () => {
  it('A03.6 — backdating без дублей consumptions', async () => {
    // @acceptance A03.6
    const productA = await prisma.product.findUniqueOrThrow({ where: { sku: 'SKU-A' } });
    const before = await prisma.fifoConsumption.count({
      where: { saleItem: { productId: productA.id } },
    });

    const receipt = await prisma.purchaseReceipt.create({
      data: { receivedAt: msk('2025-11-28'), documentNumber: 'PR-backdate' },
    });
    const item = await prisma.purchaseItem.create({
      data: {
        receiptId: receipt.id,
        productId: productA.id,
        quantity: 1,
        unitCost: new Prisma.Decimal(900),
      },
    });
    await prisma.inventoryLot.create({
      data: {
        productId: productA.id,
        purchaseItemId: item.id,
        quantityInitial: 1,
        quantityRemaining: 1,
        unitCost: new Prisma.Decimal(900),
        receivedAt: msk('2025-11-28'),
      },
    });

    await recalculateProductFromDate(productA.id, msk('2025-11-28'));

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
});