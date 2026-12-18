import { describe, expect, it } from 'vitest';
import { planFifoRestoration } from '@/domain/fifo/restoreReturn';
import { money } from '@/domain/finance/aggregates';

describe('planFifoRestoration', () => {
  it('P1.1 — обратный разворот 1 из 2 шт', () => {
    // @acceptance P1.1 UC11
    const { lines, cogsReversed } = planFifoRestoration(
      [
        { id: 'c1', lotId: 'l1', quantity: 1, amount: money('800') },
        { id: 'c2', lotId: 'l2', quantity: 1, amount: money('1000') },
      ],
      1,
    );
    expect(lines).toHaveLength(1);
    expect(lines[0]?.consumptionId).toBe('c2');
    expect(cogsReversed.toFixed(2)).toBe('1000.00');
  });
});