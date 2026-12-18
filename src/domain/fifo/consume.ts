import Decimal from 'decimal.js';
import { InsufficientStockError } from './errors';

/** Лот для списания (доменная модель без Prisma). */
export interface FifoLot {
  id: string;
  productId: string;
  receivedAt: Date;
  quantityRemaining: number;
  unitCost: Decimal;
}

export interface FifoConsumptionLine {
  lotId: string;
  quantity: number;
  unitCost: Decimal;
  amount: Decimal;
}

export interface ConsumeFifoResult {
  consumptions: FifoConsumptionLine[];
  totalCogs: Decimal;
}

/** Стабильная сортировка FIFO: receivedAt, затем id. */
export function sortLotsForFifo(lots: FifoLot[]): FifoLot[] {
  return [...lots].sort((a, b) => {
    const t = a.receivedAt.getTime() - b.receivedAt.getTime();
    if (t !== 0) return t;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Списывает quantity по FIFO. При нехватке — InsufficientStockError без частичного списания.
 * Мутирует quantityRemaining в переданных лотах при успехе.
 */
export function consumeFifo(lots: FifoLot[], quantity: number, productId: string): ConsumeFifoResult {
  if (quantity <= 0) {
    return { consumptions: [], totalCogs: new Decimal(0) };
  }

  const ordered = sortLotsForFifo(lots);
  let need = quantity;
  const consumptions: FifoConsumptionLine[] = [];

  for (const lot of ordered) {
    if (need <= 0) break;
    if (lot.quantityRemaining <= 0) continue;
    const take = Math.min(need, lot.quantityRemaining);
    consumptions.push({
      lotId: lot.id,
      quantity: take,
      unitCost: lot.unitCost,
      amount: lot.unitCost.mul(take),
    });
    need -= take;
  }

  if (need > 0) {
    const available = quantity - need;
    throw new InsufficientStockError(productId, quantity, available);
  }

  for (const line of consumptions) {
    const live = lots.find((l) => l.id === line.lotId);
    if (live) live.quantityRemaining -= line.quantity;
  }

  const totalCogs = consumptions.reduce((s, c) => s.plus(c.amount), new Decimal(0));
  return { consumptions, totalCogs };
}