import { ExpenseType, Marketplace, Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/** Даты seed в Europe/Moscow (полночь по Москве). */
function mskDate(ymd: string): Date {
  return new Date(`${ymd}T00:00:00+03:00`);
}

const money = (n: number) => new Prisma.Decimal(n.toFixed(2));

async function clearDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.fifoConsumption.deleteMany(),
    prisma.financialTransaction.deleteMany(),
    prisma.return.deleteMany(),
    prisma.expense.deleteMany(),
    prisma.saleItem.deleteMany(),
    prisma.sale.deleteMany(),
    prisma.inventoryLot.deleteMany(),
    prisma.purchaseItem.deleteMany(),
    prisma.purchaseReceipt.deleteMany(),
    prisma.marketplaceProductMapping.deleteMany(),
    prisma.marketplaceSyncJob.deleteMany(),
    prisma.marketplaceRawPayload.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.product.deleteMany(),
  ]);
}

export async function seedExpim(): Promise<void> {
  const productA = await prisma.product.create({
    data: { sku: 'SKU-A', name: 'Товар А', unit: 'шт', status: 'ACTIVE' },
  });
  const productB = await prisma.product.create({
    data: { sku: 'SKU-B', name: 'Товар Б', unit: 'шт', status: 'ACTIVE' },
  });
  // Доп. номенклатура для демо форм (без операций — не ломает оракулы §12)
  await prisma.product.createMany({
    data: [
      { sku: 'SKU-C', name: 'Товар В', unit: 'шт', status: 'ACTIVE' },
      { sku: 'SKU-D', name: 'Товар Г', unit: 'шт', status: 'ACTIVE' },
      { sku: 'SKU-E', name: 'Товар Д', unit: 'шт', status: 'ACTIVE' },
    ],
  });

  await prisma.marketplaceProductMapping.createMany({
    data: [
      { productId: productA.id, marketplace: Marketplace.OZON, externalProductId: 'OZON-A-001' },
      { productId: productA.id, marketplace: Marketplace.WB, externalProductId: 'WB-A-001' },
      { productId: productB.id, marketplace: Marketplace.OZON, externalProductId: 'OZON-B-001' },
    ],
  });

  // Поступления §12 → лоты 1:1
  const receiptA1 = await prisma.purchaseReceipt.create({
    data: { receivedAt: mskDate('2025-12-01'), documentNumber: 'PR-A-01' },
  });
  const itemA1 = await prisma.purchaseItem.create({
    data: {
      receiptId: receiptA1.id,
      productId: productA.id,
      quantity: 1,
      unitCost: money(800),
    },
  });
  await prisma.inventoryLot.create({
    data: {
      productId: productA.id,
      purchaseItemId: itemA1.id,
      quantityInitial: 1,
      quantityRemaining: 0,
      unitCost: money(800),
      receivedAt: mskDate('2025-12-01'),
    },
  });

  const receiptA2 = await prisma.purchaseReceipt.create({
    data: { receivedAt: mskDate('2025-12-03'), documentNumber: 'PR-A-02' },
  });
  const itemA2 = await prisma.purchaseItem.create({
    data: {
      receiptId: receiptA2.id,
      productId: productA.id,
      quantity: 3,
      unitCost: money(1000),
    },
  });
  await prisma.inventoryLot.create({
    data: {
      productId: productA.id,
      purchaseItemId: itemA2.id,
      quantityInitial: 3,
      quantityRemaining: 1,
      unitCost: money(1000),
      receivedAt: mskDate('2025-12-03'),
    },
  });

  const receiptB = await prisma.purchaseReceipt.create({
    data: { receivedAt: mskDate('2025-12-04'), documentNumber: 'PR-B-01' },
  });
  const itemB = await prisma.purchaseItem.create({
    data: {
      receiptId: receiptB.id,
      productId: productB.id,
      quantity: 5,
      unitCost: money(600),
    },
  });
  await prisma.inventoryLot.create({
    data: {
      productId: productB.id,
      purchaseItemId: itemB.id,
      quantityInitial: 5,
      quantityRemaining: 3,
      unitCost: money(600),
      receivedAt: mskDate('2025-12-04'),
    },
  });

  const saleOzonA = await prisma.sale.create({
    data: {
      marketplace: Marketplace.OZON,
      soldAt: mskDate('2025-12-05'),
      externalSaleId: 'seed-ozon-a-20251205',
      status: 'COMPLETED',
      items: {
        create: {
          productId: productA.id,
          quantity: 2,
          unitPrice: money(1500),
        },
      },
    },
  });

  const saleWbA = await prisma.sale.create({
    data: {
      marketplace: Marketplace.WB,
      soldAt: mskDate('2025-12-06'),
      externalSaleId: 'seed-wb-a-20251206',
      status: 'COMPLETED',
      items: {
        create: {
          productId: productA.id,
          quantity: 1,
          unitPrice: money(1500),
        },
      },
    },
  });

  const saleOzonB = await prisma.sale.create({
    data: {
      marketplace: Marketplace.OZON,
      soldAt: mskDate('2025-12-07'),
      externalSaleId: 'seed-ozon-b-20251207',
      status: 'COMPLETED',
      items: {
        create: {
          productId: productB.id,
          quantity: 2,
          unitPrice: money(1200),
        },
      },
    },
  });

  const expenseRows: Prisma.ExpenseCreateManyInput[] = [
    // Ozon Товар А — 2025-12-05
    { type: ExpenseType.COMMISSION, amount: money(300), occurredAt: mskDate('2025-12-05'), marketplace: Marketplace.OZON, productId: productA.id, saleId: saleOzonA.id },
    { type: ExpenseType.LOGISTICS, amount: money(100), occurredAt: mskDate('2025-12-05'), marketplace: Marketplace.OZON, productId: productA.id, saleId: saleOzonA.id },
    { type: ExpenseType.ADVERTISING, amount: money(150), occurredAt: mskDate('2025-12-05'), marketplace: Marketplace.OZON, productId: productA.id, saleId: saleOzonA.id },
    // WB Товар А — 2025-12-06
    { type: ExpenseType.COMMISSION, amount: money(150), occurredAt: mskDate('2025-12-06'), marketplace: Marketplace.WB, productId: productA.id, saleId: saleWbA.id },
    { type: ExpenseType.LOGISTICS, amount: money(50), occurredAt: mskDate('2025-12-06'), marketplace: Marketplace.WB, productId: productA.id, saleId: saleWbA.id },
    { type: ExpenseType.ADVERTISING, amount: money(100), occurredAt: mskDate('2025-12-06'), marketplace: Marketplace.WB, productId: productA.id, saleId: saleWbA.id },
    // Ozon Товар Б — 2025-12-07
    { type: ExpenseType.COMMISSION, amount: money(240), occurredAt: mskDate('2025-12-07'), marketplace: Marketplace.OZON, productId: productB.id, saleId: saleOzonB.id },
    { type: ExpenseType.LOGISTICS, amount: money(120), occurredAt: mskDate('2025-12-07'), marketplace: Marketplace.OZON, productId: productB.id, saleId: saleOzonB.id },
    { type: ExpenseType.ADVERTISING, amount: money(80), occurredAt: mskDate('2025-12-07'), marketplace: Marketplace.OZON, productId: productB.id, saleId: saleOzonB.id },
  ];
  await prisma.expense.createMany({ data: expenseRows });
}

async function main(): Promise<void> {
  await clearDatabase();
  await seedExpim();
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });