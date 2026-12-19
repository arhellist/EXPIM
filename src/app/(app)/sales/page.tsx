'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SaleForm } from '@/components/sales/SaleForm';
import { useFilters } from '@/components/layout/FiltersProvider';
import { listSales } from '@/lib/api/sales';
import { listProducts } from '@/lib/api/products';
import { formatDayMonth, formatMarketplaceLabel, formatRub } from '@/lib/format';

function inPeriod(iso: string, fromYmd: string, toYmd: string): boolean {
  const day = iso.slice(0, 10);
  return day >= fromYmd && day <= toYmd;
}

export default function SalesPage() {
  const { periodFrom, periodTo, marketplace } = useFilters();
  const productsQ = useQuery({ queryKey: ['products'], queryFn: listProducts });
  const salesQ = useQuery({ queryKey: ['sales'], queryFn: listSales });

  const productName = useMemo(() => {
    const m = new Map((productsQ.data ?? []).map((p) => [p.id, p.name]));
    return (id: string) => m.get(id) ?? '—';
  }, [productsQ.data]);

  const lines = (salesQ.data ?? [])
    .filter((r) => {
      if (!inPeriod(r.soldAt, periodFrom, periodTo)) return false;
      if (marketplace === 'ALL') return true;
      return r.marketplace === marketplace;
    })
    .flatMap((r) =>
      r.items.map((i) => ({
        key: i.id,
        date: r.soldAt,
        marketplace: r.marketplace,
        productName: productName(i.productId),
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-white">Продажи</h1>
        <p className="text-expim-text-secondary">
          Фильтр МП: {marketplace === 'ALL' ? 'все' : formatMarketplaceLabel(marketplace)}
        </p>
      </div>
      <SaleForm products={productsQ.data ?? []} />
      <div className="table-wrap overflow-x-auto rounded-expim border border-expim-border">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-expim-border bg-black/20 text-expim-text-secondary">
            <tr>
              <th className="px-4 py-3">Дата</th>
              <th className="px-4 py-3">Площадка</th>
              <th className="px-4 py-3">Товар</th>
              <th className="px-4 py-3 text-right">Количество</th>
              <th className="px-4 py-3 text-right font-mono">Цена за единицу</th>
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
            {lines.map((row) => (
              <tr key={row.key} className="border-b border-expim-border/60">
                <td className="px-4 py-3">{formatDayMonth(row.date)}</td>
                <td className="px-4 py-3">{formatMarketplaceLabel(row.marketplace)}</td>
                <td className="px-4 py-3">{row.productName}</td>
                <td className="px-4 py-3 text-right">{row.quantity}</td>
                <td className="num px-4 py-3 text-right font-mono">{formatRub(row.unitPrice)}</td>
              </tr>
            ))}
            {!salesQ.isLoading && lines.length === 0 ? (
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