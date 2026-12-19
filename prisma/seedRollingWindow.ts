import { ExpenseType, Marketplace, Prisma, type PrismaClient } from '@prisma/client';
import { createPurchaseReceipt } from '../src/infrastructure/repositories/purchaseRepository';
import { createSale } from '../src/infrastructure/services/createSale';
import { SEED_CATALOG } from './seedCatalog';

const MSK = 'Europe/Moscow';

function mskYmd(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: MSK }).format(date);
}

function mskMidnight(ymd: string): Date {
  return new Date(`${ymd}T12:00:00+03:00`);
}

/**
 * Демо-операции в скользящем окне ~30 дней до «сегодня» (MSK),
 * чтобы дефолтный период в UI не был пустым.
 */
export async function seedRollingWindow(prisma: PrismaClient): Promise<void> {
  if (process.env.EXPIM_SEED_SKIP_DEMO === '1') return;

  const bulk = await prisma.product.findMany({
    where: { sku: { startsWith: 'EXP-STD-' } },
    orderBy: { sku: 'asc' },
    take: 30,
    select: { id: true, sku: true },
  });
  if (bulk.length < 10) return;

  const core = await prisma.product.findMany({
    where: {
      sku: {
        in: [
          SEED_CATALOG.products.usbcCable.sku,
          SEED_CATALOG.products.organizer.sku,
          SEED_CATALOG.products.yogaMat.sku,
        ],
      },
    },
    select: { id: true, sku: true },
  });
  const coreBySku = new Map(core.map((p) => [p.sku, p.id]));

  const today = new Date();
  const endYmd = mskYmd(today);

  await createPurchaseReceipt({
    receivedAt: mskMidnight(mskYmd(new Date(today.getTime() - 25 * 86400000))),
    documentNumber: `ПТ-ROLL-${endYmd}`,
    items: [
      {
        productId: coreBySku.get(SEED_CATALOG.products.usbcCable.sku) ?? bulk[0]!.id,
        quantity: 12,
        unitCost: 125,
      },
      {
        productId: coreBySku.get(SEED_CATALOG.products.organizer.sku) ?? bulk[1]!.id,
        quantity: 8,
        unitCost: 205,
      },
    ],
  });

  for (let offset = 0; offset < 28; offset += 2) {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    const ymd = mskYmd(d);
    const product = bulk[offset % bulk.length]!;
    const mp = offset % 3 === 0 ? Marketplace.WB : Marketplace.OZON;
    const qty = 1 + (offset % 3);
    const price = 480 + (offset % 7) * 55;
    const { sale } = await createSale({
      marketplace: mp,
      soldAt: mskMidnight(ymd),
      externalSaleId: `ROLL-${ymd}-${product.sku}`,
      idempotencyKey: `rolling-sale-${ymd}-${product.sku}`,
      items: [{ productId: product.id, quantity: qty, unitPrice: price }],
    });
    const commission = new Prisma.Decimal((Math.round(price * qty * 0.12 * 100) / 100).toFixed(2));
    const logistics = new Prisma.Decimal((40 + (offset % 4) * 10).toFixed(2));
    await prisma.expense.createMany({
      data: [
        {
          type: ExpenseType.COMMISSION,
          amount: commission,
          occurredAt: mskMidnight(ymd),
          marketplace: mp,
          productId: product.id,
          saleId: sale.id,
        },
        {
          type: ExpenseType.LOGISTICS,
          amount: logistics,
          occurredAt: mskMidnight(ymd),
          marketplace: mp,
          productId: product.id,
          saleId: sale.id,
        },
      ],
    });
  }
}