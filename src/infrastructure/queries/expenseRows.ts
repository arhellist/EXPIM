import { ExpenseType } from '@prisma/client';
import { prisma } from '@/infrastructure/prisma/client';

export type ExpenseTableRow = {
  marketplace: string;
  productName: string;
  commission: string;
  logistics: string;
  advertising: string;
};

/** Строки «Расходы» как в about.txt: площадка × товар × три вида расхода. */
export async function listExpenseTableRows(): Promise<ExpenseTableRow[]> {
  const expenses = await prisma.expense.findMany({
    include: { product: true },
    orderBy: [{ occurredAt: 'asc' }, { marketplace: 'asc' }],
  });

  type Acc = { marketplace: string; productName: string; c: number; l: number; a: number };
  const byKey = new Map<string, Acc>();

  for (const e of expenses) {
    const productName = e.product?.name ?? '—';
    const key = `${e.marketplace}:${e.productId ?? productName}:${e.saleId ?? e.id}`;
    let row = byKey.get(key);
    if (!row) {
      row = { marketplace: e.marketplace, productName, c: 0, l: 0, a: 0 };
      byKey.set(key, row);
    }
    const amt = Number(e.amount.toString());
    if (e.type === ExpenseType.COMMISSION) row.c += amt;
    else if (e.type === ExpenseType.LOGISTICS) row.l += amt;
    else if (e.type === ExpenseType.ADVERTISING) row.a += amt;
  }

  return Array.from(byKey.values()).map((r) => ({
    marketplace: r.marketplace,
    productName: r.productName,
    commission: r.c.toFixed(2),
    logistics: r.l.toFixed(2),
    advertising: r.a.toFixed(2),
  }));
}