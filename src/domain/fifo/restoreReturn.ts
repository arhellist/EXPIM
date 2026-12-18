import type Decimal from 'decimal.js';
import { money } from '@/domain/finance/aggregates';

export type ConsumptionRow = {
  id: string;
  lotId: string;
  quantity: number;
  amount: Decimal;
};

export type RestorationLine = {
  consumptionId: string;
  lotId: string;
  quantity: number;
  amount: Decimal;
};

/** Обратный разворот FIFO: снимаем quantity с consumptions с конца (LIFO относительно списания). */
export function planFifoRestoration(
  consumptions: ConsumptionRow[],
  returnQuantity: number,
): { lines: RestorationLine[]; cogsReversed: Decimal } {
  if (returnQuantity <= 0) {
    throw new Error('returnQuantity must be positive');
  }
  const ordered = [...consumptions].sort((a, b) => a.id.localeCompare(b.id));
  let remaining = returnQuantity;
  const lines: RestorationLine[] = [];
  let cogsReversed = money(0);

  for (let i = ordered.length - 1; i >= 0 && remaining > 0; i -= 1) {
    const row = ordered[i];
    if (row.quantity <= 0) continue;
    const take = Math.min(remaining, row.quantity);
    const amount = money(row.amount.toString()).mul(take).div(row.quantity);
    lines.push({
      consumptionId: row.id,
      lotId: row.lotId,
      quantity: take,
      amount,
    });
    cogsReversed = cogsReversed.plus(amount);
    remaining -= take;
  }

  if (remaining > 0) {
    throw new Error('RETURN_EXCEEDS_CONSUMED');
  }

  return { lines, cogsReversed };
}