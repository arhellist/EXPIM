import { ExpenseType, Marketplace, Prisma } from '@prisma/client';
import { createReturn } from '../src/infrastructure/services/createReturn';
import { createSale } from '../src/infrastructure/services/createSale';
import { createPurchaseReceipt } from '../src/infrastructure/repositories/purchaseRepository';
import type { PrismaClient } from '@prisma/client';
import { SEED_CATALOG } from './seedCatalog';

const money = (n: number) => new Prisma.Decimal(n.toFixed(2));

function mskDate(ymd: string): Date {
  return new Date(`${ymd}T00:00:00+03:00`);
}

async function attachSaleExpenses(
  prisma: PrismaClient,
  saleId: string,
  productId: string,
  marketplace: Marketplace,
  soldAt: Date,
  parts: { type: ExpenseType; amount: number }[],
): Promise<void> {
  await prisma.expense.createMany({
    data: parts.map((p) => ({
      type: p.type,
      amount: money(p.amount),
      occurredAt: soldAt,
      marketplace,
      productId,
      saleId,
    })),
  });
}

/**
 * Демо-операции вне оракула §12 (01–07.12): продажи в основном в ноябре,
 * поступления и возвраты — для наполненных списков и графиков при периоде с 20.11.
 */
export async function seedDemoActivity(prisma: PrismaClient): Promise<void> {
  if (process.env.EXPIM_SEED_SKIP_DEMO === '1') {
    return;
  }

  const P = SEED_CATALOG.products;
  const bySku = new Map(
    (
      await prisma.product.findMany({
        where: {
          sku: {
            in: [P.usbcCable.sku, P.organizer.sku, P.yogaMat.sku],
          },
        },
        select: { id: true, sku: true },
      })
    ).map((r) => [r.sku, r.id]),
  );

  const bulk = await prisma.product.findMany({
    where: { sku: { startsWith: 'EXP-STD-' } },
    orderBy: { sku: 'asc' },
    take: 18,
    select: { id: true, sku: true },
  });

  const usbc = bySku.get(P.usbcCable.sku);
  const organizer = bySku.get(P.organizer.sku);
  const yoga = bySku.get(P.yogaMat.sku);
  if (!usbc || !organizer || !yoga) {
    throw new Error('seedDemoActivity: core demo products missing');
  }

  await createPurchaseReceipt({
    receivedAt: mskDate('2025-11-20'),
    documentNumber: 'ПТ-DEMO-1120',
    comment: 'Демо: пополнение перед продажами',
    items: [
      { productId: usbc, quantity: 24, unitCost: 120 },
      { productId: organizer, quantity: 18, unitCost: 210 },
    ],
  });

  await createPurchaseReceipt({
    receivedAt: mskDate('2025-11-22'),
    documentNumber: 'ПТ-DEMO-1122',
    items: [{ productId: yoga, quantity: 14, unitCost: 890 }],
  });

  if (bulk.length >= 6) {
    await createPurchaseReceipt({
      receivedAt: mskDate('2025-11-25'),
      documentNumber: 'ПТ-DEMO-1125',
      items: bulk.slice(0, 6).map((p, i) => ({
        productId: p.id,
        quantity: 8 + (i % 5),
        unitCost: 140 + i * 15,
      })),
    });
  }

  await createPurchaseReceipt({
    receivedAt: mskDate('2025-12-02'),
    documentNumber: 'ПТ-DEMO-1202',
    items: [{ productId: usbc, quantity: 10, unitCost: 118 }],
  });

  type SaleSpec = {
    ymd: string;
    mp: Marketplace;
    external: string;
    idem: string;
    lines: { productId: string; qty: number; price: number }[];
    exp: { type: ExpenseType; amount: number }[];
  };

  const specs: SaleSpec[] = [
    {
      ymd: '2025-11-21',
      mp: Marketplace.OZON,
      external: 'DEMO-OZ-251121-01',
      idem: 'demo-sale-251121-oz-1',
      lines: [{ productId: usbc, qty: 3, price: 449 }],
      exp: [
        { type: ExpenseType.COMMISSION, amount: 68 },
        { type: ExpenseType.LOGISTICS, amount: 45 },
        { type: ExpenseType.ADVERTISING, amount: 30 },
      ],
    },
    {
      ymd: '2025-11-23',
      mp: Marketplace.WB,
      external: 'DEMO-WB-251123-01',
      idem: 'demo-sale-251123-wb-1',
      lines: [{ productId: organizer, qty: 2, price: 690 }],
      exp: [
        { type: ExpenseType.COMMISSION, amount: 96 },
        { type: ExpenseType.LOGISTICS, amount: 55 },
      ],
    },
    {
      ymd: '2025-11-24',
      mp: Marketplace.OZON,
      external: 'DEMO-OZ-251124-01',
      idem: 'demo-sale-251124-oz-1',
      lines: [{ productId: yoga, qty: 1, price: 1890 }],
      exp: [
        { type: ExpenseType.COMMISSION, amount: 189 },
        { type: ExpenseType.ADVERTISING, amount: 120 },
      ],
    },
    {
      ymd: '2025-11-26',
      mp: Marketplace.WB,
      external: 'DEMO-WB-251126-01',
      idem: 'demo-sale-251126-wb-1',
      lines: [
        { productId: usbc, qty: 2, price: 459 },
        { productId: organizer, qty: 1, price: 710 },
      ],
      exp: [
        { type: ExpenseType.COMMISSION, amount: 110 },
        { type: ExpenseType.LOGISTICS, amount: 70 },
        { type: ExpenseType.ADVERTISING, amount: 45 },
      ],
    },
    {
      ymd: '2025-11-28',
      mp: Marketplace.WB,
      external: 'DEMO-WB-251128-01',
      idem: 'demo-sale-251128-wb-1',
      lines: [{ productId: yoga, qty: 2, price: 1790 }],
      exp: [
        { type: ExpenseType.COMMISSION, amount: 250 },
        { type: ExpenseType.ADVERTISING, amount: 90 },
      ],
    },
    {
      ymd: '2025-11-29',
      mp: Marketplace.OZON,
      external: 'DEMO-OZ-251129-01',
      idem: 'demo-sale-251129-oz-1',
      lines: [{ productId: usbc, qty: 4, price: 439 }],
      exp: [
        { type: ExpenseType.COMMISSION, amount: 105 },
        { type: ExpenseType.LOGISTICS, amount: 60 },
      ],
    },
    {
      ymd: '2025-11-30',
      mp: Marketplace.WB,
      external: 'DEMO-WB-251130-01',
      idem: 'demo-sale-251130-wb-1',
      lines: [{ productId: organizer, qty: 3, price: 680 }],
      exp: [
        { type: ExpenseType.COMMISSION, amount: 140 },
        { type: ExpenseType.ADVERTISING, amount: 75 },
      ],
    },
  ];

  for (let i = 0; i < Math.min(8, bulk.length); i++) {
    const day = 22 + (i % 7);
    const ymd = `2025-11-${String(day).padStart(2, '0')}`;
    specs.push({
      ymd,
      mp: i % 2 === 0 ? Marketplace.OZON : Marketplace.WB,
      external: `DEMO-BULK-${bulk[i]!.sku}-${ymd}`,
      idem: `demo-bulk-${i}-${ymd}`,
      lines: [{ productId: bulk[i]!.id, qty: 1 + (i % 3), price: 520 + i * 37 }],
      exp: [
        { type: ExpenseType.COMMISSION, amount: 45 + i * 5 },
        { type: ExpenseType.LOGISTICS, amount: 35 },
      ],
    });
  }

  let returnSaleItemId: string | null = null;

  for (const s of specs) {
    const soldAt = mskDate(s.ymd);
    const { sale } = await createSale({
      marketplace: s.mp,
      soldAt,
      externalSaleId: s.external,
      idempotencyKey: s.idem,
      items: s.lines.map((l) => ({
        productId: l.productId,
        quantity: l.qty,
        unitPrice: l.price,
      })),
    });
    const primaryProductId = s.lines[0]!.productId;
    await attachSaleExpenses(prisma, sale.id, primaryProductId, s.mp, soldAt, s.exp);
    if (s.external === 'DEMO-OZ-251129-01') {
      returnSaleItemId = sale.items[0]!.id;
    }
  }

  if (returnSaleItemId) {
    await createReturn({
      saleItemId: returnSaleItemId,
      quantity: 1,
      amount: 439,
      returnedAt: mskDate('2025-11-30'),
      idempotencyKey: 'demo-return-251130-1',
    });
  }

  if (bulk[10]) {
    const { sale } = await createSale({
      marketplace: Marketplace.OZON,
      soldAt: mskDate('2025-11-30'),
      externalSaleId: 'DEMO-OZ-251130-02',
      idempotencyKey: 'demo-sale-251130-oz-2',
      items: [{ productId: bulk[10].id, quantity: 2, unitPrice: 640 }],
    });
    await attachSaleExpenses(prisma, sale.id, bulk[10].id, Marketplace.OZON, mskDate('2025-11-30'), [
      { type: ExpenseType.COMMISSION, amount: 77 },
      { type: ExpenseType.LOGISTICS, amount: 40 },
    ]);
    const itemId = sale.items[0]!.id;
    await createReturn({
      saleItemId: itemId,
      quantity: 1,
      amount: 640,
      returnedAt: mskDate('2025-11-30'),
      idempotencyKey: 'demo-return-251130-2',
    });
  }
}