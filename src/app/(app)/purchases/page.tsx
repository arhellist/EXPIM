'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PurchaseForm } from '@/components/purchases/PurchaseForm';
import { useFilters } from '@/components/layout/FiltersProvider';
import { listPurchases } from '@/lib/api/purchases';
import { listProducts } from '@/lib/api/products';
import { formatDayMonth, formatRub } from '@/lib/format';

function inPeriod(iso: string, fromYmd: string, toYmd: string): boolean {
  const day = iso.slice(0, 10);
  return day >= fromYmd && day <= toYmd;
}

export default function PurchasesPage() {
  const { periodFrom, periodTo } = useFilters();
  const productsQ = useQuery({ queryKey: ['products'], queryFn: listProducts });
  const purchasesQ = useQuery({ queryKey: ['purchases'], queryFn: listPurchases });

  const productName = useMemo(() => {
    const m = new Map((productsQ.data ?? []).map((p) => [p.id, p.name]));
    return (id: string) => m.get(id) ?? '—';
  }, [productsQ.data]);

  const lines = (purchasesQ.data ?? [])
    .filter((r) => inPeriod(r.receivedAt, periodFrom, periodTo))
    .flatMap((r) =>
      r.items.map((i) => ({
        key: i.id,
        date: r.receivedAt,
        productName: productName(i.productId),
        quantity: i.quantity,
        unitCost: i.unitCost,
      })),
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-white">Поступления товаров</h1>
        <p className="text-expim-text-secondary">Период: {periodFrom} — {periodTo}</p>
      </div>
      <PurchaseForm products={productsQ.data ?? []} />
      <div className="table-wrap overflow-x-auto rounded-expim border border-expim-border">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="border-b border-expim-border bg-black/20 text-expim-text-secondary">
            <tr>
              <th className="px-4 py-3">Дата</th>
              <th className="px-4 py-3">Товар</th>
              <th className="px-4 py-3 text-right">Количество</th>
              <th className="px-4 py-3 text-right font-mono">Цена закупки</th>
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
            {lines.map((row) => (
              <tr key={row.key} className="border-b border-expim-border/60">
                <td className="px-4 py-3">{formatDayMonth(row.date)}</td>
                <td className="px-4 py-3">{row.productName}</td>
                <td className="px-4 py-3 text-right">{row.quantity}</td>
                <td className="num px-4 py-3 text-right font-mono">{formatRub(row.unitCost)}</td>
              </tr>
            ))}
            {!purchasesQ.isLoading && lines.length === 0 ? (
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