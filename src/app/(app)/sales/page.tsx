'use client';

import { useQuery } from '@tanstack/react-query';
import { SaleForm } from '@/components/sales/SaleForm';
import { useFilters } from '@/components/layout/FiltersProvider';
import { listSales } from '@/lib/api/sales';
import { listProducts } from '@/lib/api/products';
import { formatRub } from '@/lib/format';

function inPeriod(iso: string, fromYmd: string, toYmd: string): boolean {
  const day = iso.slice(0, 10);
  return day >= fromYmd && day <= toYmd;
}

export default function SalesPage() {
  const { periodFrom, periodTo, marketplace } = useFilters();
  const productsQ = useQuery({ queryKey: ['products'], queryFn: listProducts });
  const salesQ = useQuery({ queryKey: ['sales'], queryFn: listSales });

  const rows = (salesQ.data ?? []).filter((r) => {
    if (!inPeriod(r.soldAt, periodFrom, periodTo)) return false;
    if (marketplace === 'ALL') return true;
    return r.marketplace === marketplace;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-white">Продажи</h1>
        <p className="text-expim-text-secondary">
          Фильтр МП: {marketplace === 'ALL' ? 'все' : marketplace}
        </p>
      </div>
      <SaleForm products={productsQ.data ?? []} />
      <div className="table-wrap overflow-x-auto rounded-expim border border-expim-border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-expim-border bg-black/20 text-expim-text-secondary">
            <tr>
              <th className="px-4 py-3">Дата</th>
              <th className="px-4 py-3">МП</th>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3 text-right">Строк</th>
              <th className="px-4 py-3 text-right font-mono">Выручка</th>
            </tr>
          </thead>
          <tbody data-testid="sales-table">
            {salesQ.isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-expim-text-secondary">
                  Загрузка…
                </td>
              </tr>
            ) : null}
            {rows.map((r) => {
              const total = r.items.reduce((s, i) => s + Number(i.lineTotal), 0);
              return (
                <tr key={r.id} className="border-b border-expim-border/60">
                  <td className="px-4 py-3">{r.soldAt.slice(0, 10)}</td>
                  <td className="px-4 py-3">{r.marketplace}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.externalSaleId ?? r.id.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-right">{r.items.length}</td>
                  <td className="num px-4 py-3 text-right font-mono">{formatRub(total)}</td>
                </tr>
              );
            })}
            {!salesQ.isLoading && rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-expim-text-secondary">
                  Нет продаж по фильтру
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}