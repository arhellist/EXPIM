'use client';

import { useQuery } from '@tanstack/react-query';
import { listExpenses } from '@/lib/api/expenses';
import { formatMarketplaceLabel, formatRub } from '@/lib/format';

export default function ExpensesPage() {
  const expensesQ = useQuery({ queryKey: ['expenses-table'], queryFn: listExpenses });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-white">Расходы</h1>
        <p className="text-expim-text-secondary">Комиссия, логистика и реклама по товарам и площадкам (данные seed)</p>
      </div>
      <div className="table-wrap overflow-x-auto rounded-expim border border-expim-border">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-expim-border bg-black/20 text-expim-text-secondary">
            <tr>
              <th className="px-4 py-3">Площадка</th>
              <th className="px-4 py-3">Товар</th>
              <th className="px-4 py-3 text-right font-mono">Комиссия</th>
              <th className="px-4 py-3 text-right font-mono">Логистика</th>
              <th className="px-4 py-3 text-right font-mono">Реклама</th>
            </tr>
          </thead>
          <tbody data-testid="expenses-table">
            {expensesQ.isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-expim-text-secondary">
                  Загрузка…
                </td>
              </tr>
            ) : null}
            {(expensesQ.data ?? []).map((r, idx) => (
              <tr key={`${r.marketplace}-${r.productName}-${idx}`} className="border-b border-expim-border/60">
                <td className="px-4 py-3">{formatMarketplaceLabel(r.marketplace)}</td>
                <td className="px-4 py-3">{r.productName}</td>
                <td className="num px-4 py-3 text-right font-mono">{formatRub(r.commission)}</td>
                <td className="num px-4 py-3 text-right font-mono">{formatRub(r.logistics)}</td>
                <td className="num px-4 py-3 text-right font-mono">{formatRub(r.advertising)}</td>
              </tr>
            ))}
            {!expensesQ.isLoading && (expensesQ.data ?? []).length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-expim-text-secondary">
                  Нет расходов
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}