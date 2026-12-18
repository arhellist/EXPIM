'use client';

import { useQuery } from '@tanstack/react-query';
import { PurchaseForm } from '@/components/purchases/PurchaseForm';
import { useFilters } from '@/components/layout/FiltersProvider';
import { listPurchases } from '@/lib/api/purchases';
import { listProducts } from '@/lib/api/products';
import { formatRub } from '@/lib/format';

function inPeriod(iso: string, fromYmd: string, toYmd: string): boolean {
  const day = iso.slice(0, 10);
  return day >= fromYmd && day <= toYmd;
}

export default function PurchasesPage() {
  const { periodFrom, periodTo } = useFilters();
  const productsQ = useQuery({ queryKey: ['products'], queryFn: listProducts });
  const purchasesQ = useQuery({ queryKey: ['purchases'], queryFn: listPurchases });

  const rows = (purchasesQ.data ?? []).filter((r) => inPeriod(r.receivedAt, periodFrom, periodTo));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-white">Поступления</h1>
        <p className="text-expim-text-secondary">Период topbar: {periodFrom} — {periodTo}</p>
      </div>
      <PurchaseForm products={productsQ.data ?? []} />
      <div className="table-wrap overflow-x-auto rounded-expim border border-expim-border">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-expim-border bg-black/20 text-expim-text-secondary">
            <tr>
              <th className="px-4 py-3">Дата</th>
              <th className="px-4 py-3">Документ</th>
              <th className="px-4 py-3 text-right">Строк</th>
              <th className="px-4 py-3 text-right font-mono">Сумма закупки</th>
            </tr>
          </thead>
          <tbody data-testid="purchases-table">
            {purchasesQ.isLoading ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-expim-text-secondary">
                  Загрузка…
                </td>
              </tr>
            ) : null}
            {rows.map((r) => {
              const total = r.items.reduce(
                (s, i) => s + Number(i.unitCost) * i.quantity,
                0,
              );
              return (
                <tr key={r.id} className="border-b border-expim-border/60">
                  <td className="px-4 py-3">{r.receivedAt.slice(0, 10)}</td>
                  <td className="px-4 py-3">{r.documentNumber ?? '—'}</td>
                  <td className="px-4 py-3 text-right">{r.items.length}</td>
                  <td className="num px-4 py-3 text-right font-mono">{formatRub(total)}</td>
                </tr>
              );
            })}
            {!purchasesQ.isLoading && rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-expim-text-secondary">
                  Нет поступлений в выбранном периоде
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}