import { Prisma } from '@prisma/client';
import { consumeFifo, type FifoLot } from '@/domain/fifo/consume';
import { prisma } from '@/infrastructure/prisma/client';

const EPOCH = new Date(0);

function isFullReplay(fromDate: Date): boolean {
  return fromDate.getTime() <= EPOCH.getTime() + 1;
}

/**
 * Пересчёт FIFO и COGS для товара с даты fromDate (включительно по soldAt продаж).
 */
export async function recalculateProductFromDate(productId: string, fromDate: Date): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const allSaleItems = await tx.saleItem.findMany({
      where: { productId },
      include: { sale: true },
      orderBy: [{ sale: { soldAt: 'asc' } }, { id: 'asc' }],
    });

    const full = isFullReplay(fromDate);
    const saleItemsToReplay = full
      ? allSaleItems
      : allSaleItems.filter((si) => si.sale.soldAt >= fromDate);

    if (saleItemsToReplay.length === 0 && !full) return;

    const replayIdList = saleItemsToReplay.map((si) => si.id);

  if (full) {
      const allIds = allSaleItems.map((si) => si.id);
      const existing = await tx.fifoConsumption.findMany({
        where: { saleItemId: { in: allIds } },
      });
      for (const c of existing) {
        await tx.inventoryLot.update({
          where: { id: c.lotId },
          data: { quantityRemaining: { increment: c.quantity } },
        });
      }
      await tx.financialTransaction.deleteMany({
        where: { type: 'COGS', sourceType: 'SALE_ITEM', sourceId: { in: allIds } },
      });
      await tx.fifoConsumption.deleteMany({ where: { saleItemId: { in: allIds } } });

      const lotsReset = await tx.inventoryLot.findMany({ where: { productId } });
      for (const lot of lotsReset) {
        await tx.inventoryLot.update({
          where: { id: lot.id },
          data: { quantityRemaining: lot.quantityInitial },
        });
      }
    } else {
      const existingConsumptions = await tx.fifoConsumption.findMany({
        where: { saleItemId: { in: replayIdList } },
      });
      for (const c of existingConsumptions) {
        await tx.inventoryLot.update({
          where: { id: c.lotId },
          data: { quantityRemaining: { increment: c.quantity } },
        });
      }
      await tx.financialTransaction.deleteMany({
        where: {
          type: 'COGS',
          sourceType: 'SALE_ITEM',
          sourceId: { in: replayIdList },
        },
      });
      await tx.fifoConsumption.deleteMany({ where: { saleItemId: { in: replayIdList } } });
    }

    const lots = await tx.inventoryLot.findMany({ where: { productId } });
    const domainLots: FifoLot[] = lots.map((l) => ({
      id: l.id,
      productId: l.productId,
      receivedAt: l.receivedAt,
      quantityRemaining: l.quantityRemaining,
      unitCost: new Prisma.Decimal(l.unitCost.toString()),
    }));

    for (const item of saleItemsToReplay) {
      const { consumptions, totalCogs } = consumeFifo(domainLots, item.quantity, productId);

      for (const line of consumptions) {
        await tx.fifoConsumption.create({
          data: {
            saleItemId: item.id,
            lotId: line.lotId,
            quantity: line.quantity,
            unitCost: line.unitCost,
            amount: line.amount,
          },
        });
      }

      for (const lot of domainLots) {
        await tx.inventoryLot.update({
          where: { id: lot.id },
          data: { quantityRemaining: lot.quantityRemaining },
        });
      }

      await tx.financialTransaction.create({
        data: {
          type: 'COGS',
          amount: totalCogs,
          occurredAt: item.sale.soldAt,
          productId,
          marketplace: item.sale.marketplace,
          saleId: item.saleId,
          sourceType: 'SALE_ITEM',
          sourceId: item.id,
        },
      });
    }
  });
}

/** Полный пересчёт FIFO/COGS по всем товарам (после seed). */
export async function recalculateAllProductsFromEpoch(): Promise<void> {
  const products = await prisma.product.findMany({ select: { id: true } });
  for (const p of products) {
    await recalculateProductFromDate(p.id, EPOCH);
  }
}