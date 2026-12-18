import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { consumeFifo, sortLotsForFifo, type FifoLot } from '@/domain/fifo/consume';
import { InsufficientStockError } from '@/domain/fifo/errors';

const d = (n: number) => new Decimal(n);
const day = (s: string) => new Date(`${s}T00:00:00+03:00`);

function cloneLots(lots: FifoLot[]): FifoLot[] {
  return lots.map((l) => ({ ...l, unitCost: new Decimal(l.unitCost) }));
}

function lotsProductA(): FifoLot[] {
  return [
    {
      id: 'lot-a1',
      productId: 'A',
      receivedAt: day('2025-12-01'),
      quantityRemaining: 1,
      unitCost: d(800),
    },
    {
      id: 'lot-a2',
      productId: 'A',
      receivedAt: day('2025-12-03'),
      quantityRemaining: 3,
      unitCost: d(1000),
    },
  ];
}

describe('consumeFifo', () => {
  it('A03.1 — COGS 1800 для 2 шт Товар А', () => {
    // @acceptance A03.1
    const lots = lotsProductA();
    const { totalCogs } = consumeFifo(lots, 2, 'A');
    expect(totalCogs.toNumber()).toBe(1800);
  });

  it('A03.2 — COGS 1000 для 1 шт после A03.1', () => {
    // @acceptance A03.2
    const lots = lotsProductA();
    consumeFifo(lots, 2, 'A');
    const { totalCogs } = consumeFifo(lots, 1, 'A');
    expect(totalCogs.toNumber()).toBe(1000);
  });

  it('A03.3 — COGS 1200 для 2 шт Товар Б', () => {
    // @acceptance A03.3
    const lots: FifoLot[] = [
      {
        id: 'lot-b1',
        productId: 'B',
        receivedAt: day('2025-12-04'),
        quantityRemaining: 5,
        unitCost: d(600),
      },
    ];
    const { totalCogs } = consumeFifo(lots, 2, 'B');
    expect(totalCogs.toNumber()).toBe(1200);
  });

  it('A03.4 — InsufficientStockError при продаже 5 из 1', () => {
    // @acceptance A03.4
    const lots: FifoLot[] = [
      {
        id: 'lot-x',
        productId: 'X',
        receivedAt: day('2025-12-01'),
        quantityRemaining: 1,
        unitCost: d(100),
      },
    ];
    expect(() => consumeFifo(lots, 5, 'X')).toThrow(InsufficientStockError);
    expect(lots[0].quantityRemaining).toBe(1);
  });

  it('P03.1 — порядок при равных датах по id', () => {
    // @property P03.1
    const lots: FifoLot[] = [
      {
        id: 'b',
        productId: 'P',
        receivedAt: day('2025-12-01'),
        quantityRemaining: 1,
        unitCost: d(10),
      },
      {
        id: 'a',
        productId: 'P',
        receivedAt: day('2025-12-01'),
        quantityRemaining: 1,
        unitCost: d(20),
      },
    ];
    const sorted = sortLotsForFifo(lots);
    expect(sorted[0].id).toBe('a');
    const copy = cloneLots(lots);
    const { consumptions } = consumeFifo(copy, 1, 'P');
    expect(consumptions[0].lotId).toBe('a');
  });
});