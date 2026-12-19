import { ExpenseType, Marketplace, Prisma, PrismaClient } from '@prisma/client';
import { SEED_CATALOG } from './seedCatalog';
import { recalculateAllProductsFromEpoch } from '../src/infrastructure/recalc/recalculateProductFromDate';
import { seedBulkCatalog, SEED_TARGET_PRODUCT_COUNT } from './seedBulk';
import { seedDemoActivity } from './seedDemoActivity';
import { seedRollingWindow } from './seedRollingWindow';

const prisma = new PrismaClient();
const { products: P, marketplaceIds: MP, documents: DOC, saleRefs: SALE } = SEED_CATALOG;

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
    data: { sku: P.thermos.sku, name: P.thermos.name, unit: P.thermos.unit, status: 'ACTIVE' },
  });
  const productB = await prisma.product.create({
    data: { sku: P.spatulas.sku, name: P.spatulas.name, unit: P.spatulas.unit, status: 'ACTIVE' },
  });
  await prisma.product.createMany({
    data: [
      { sku: P.usbcCable.sku, name: P.usbcCable.name, unit: P.usbcCable.unit, status: 'ACTIVE' },
      { sku: P.organizer.sku, name: P.organizer.name, unit: P.organizer.unit, status: 'ACTIVE' },
      { sku: P.yogaMat.sku, name: P.yogaMat.name, unit: P.yogaMat.unit, status: 'ACTIVE' },
    ],
  });

  await prisma.marketplaceProductMapping.createMany({
    data: [
      {
        productId: productA.id,
        marketplace: Marketplace.OZON,
        externalProductId: MP.ozonThermos,
      },
      { productId: productA.id, marketplace: Marketplace.WB, externalProductId: MP.wbThermos },
      {
        productId: productB.id,
        marketplace: Marketplace.OZON,
        externalProductId: MP.ozonSpatulas,
      },
    ],
  });

  const receiptA1 = await prisma.purchaseReceipt.create({
    data: { receivedAt: mskDate('2025-12-01'), documentNumber: DOC.receiptThermos1 },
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
    data: { receivedAt: mskDate('2025-12-03'), documentNumber: DOC.receiptThermos2 },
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
    data: { receivedAt: mskDate('2025-12-04'), documentNumber: DOC.receiptSpatulas },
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

  const extraCore = await prisma.product.findMany({
    where: { sku: { in: [P.usbcCable.sku, P.organizer.sku, P.yogaMat.sku] } },
    orderBy: { sku: 'asc' },
  });
  for (let i = 0; i < extraCore.length; i++) {
    const prod = extraCore[i]!;
    const qty = 4 + i;
    const unitCost = money(150 + i * 40);
    const receipt = await prisma.purchaseReceipt.create({
      data: {
        receivedAt: mskDate('2025-11-28'),
        documentNumber: `ПТ-CORE-${String(i + 1).padStart(2, '0')}`,
      },
    });
    const item = await prisma.purchaseItem.create({
      data: {
        receiptId: receipt.id,
        productId: prod.id,
        quantity: qty,
        unitCost,
      },
    });
    await prisma.inventoryLot.create({
      data: {
        productId: prod.id,
        purchaseItemId: item.id,
        quantityInitial: qty,
        quantityRemaining: qty,
        unitCost,
        receivedAt: mskDate('2025-11-28'),
      },
    });
  }

  const saleOzonA = await prisma.sale.create({
    data: {
      marketplace: Marketplace.OZON,
      soldAt: mskDate('2025-12-05'),
      externalSaleId: SALE.ozonThermos,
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
      externalSaleId: SALE.wbThermos,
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
      externalSaleId: SALE.ozonSpatulas,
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
    {
      type: ExpenseType.COMMISSION,
      amount: money(300),
      occurredAt: mskDate('2025-12-05'),
      marketplace: Marketplace.OZON,
      productId: productA.id,
      saleId: saleOzonA.id,
    },
    {
      type: ExpenseType.LOGISTICS,
      amount: money(100),
      occurredAt: mskDate('2025-12-05'),
      marketplace: Marketplace.OZON,
      productId: productA.id,
      saleId: saleOzonA.id,
    },
    {
      type: ExpenseType.ADVERTISING,
      amount: money(150),
      occurredAt: mskDate('2025-12-05'),
      marketplace: Marketplace.OZON,
      productId: productA.id,
      saleId: saleOzonA.id,
    },
    {
      type: ExpenseType.COMMISSION,
      amount: money(150),
      occurredAt: mskDate('2025-12-06'),
      marketplace: Marketplace.WB,
      productId: productA.id,
      saleId: saleWbA.id,
    },
    {
      type: ExpenseType.LOGISTICS,
      amount: money(50),
      occurredAt: mskDate('2025-12-06'),
      marketplace: Marketplace.WB,
      productId: productA.id,
      saleId: saleWbA.id,
    },
    {
      type: ExpenseType.ADVERTISING,
      amount: money(100),
      occurredAt: mskDate('2025-12-06'),
      marketplace: Marketplace.WB,
      productId: productA.id,
      saleId: saleWbA.id,
    },
    {
      type: ExpenseType.COMMISSION,
      amount: money(240),
      occurredAt: mskDate('2025-12-07'),
      marketplace: Marketplace.OZON,
      productId: productB.id,
      saleId: saleOzonB.id,
    },
    {
      type: ExpenseType.LOGISTICS,
      amount: money(120),
      occurredAt: mskDate('2025-12-07'),
      marketplace: Marketplace.OZON,
      productId: productB.id,
      saleId: saleOzonB.id,
    },
    {
      type: ExpenseType.ADVERTISING,
      amount: money(80),
      occurredAt: mskDate('2025-12-07'),
      marketplace: Marketplace.OZON,
      productId: productB.id,
      saleId: saleOzonB.id,
    },
  ];
  await prisma.expense.createMany({ data: expenseRows });
  await seedBulkCatalog(prisma, SEED_TARGET_PRODUCT_COUNT);
}

async function main(): Promise<void> {
  await clearDatabase();
  await seedExpim();
  await recalculateAllProductsFromEpoch();
  await seedDemoActivity(prisma);
  await seedRollingWindow(prisma);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });