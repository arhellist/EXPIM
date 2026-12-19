'use client';

import { useMemo, useState } from 'react';
import { TablePagination } from '@/components/shared/TablePagination';
import { useTablePage } from '@/hooks/useTablePage';
import { useQuery } from '@tanstack/react-query';
import { SaleForm } from '@/components/sales/SaleForm';
import { useFilters } from '@/components/layout/FiltersProvider';
import { DetailPanel, type SelectedOperation } from '@/components/shared/DetailPanel';
import { fetchOperationDetails } from '@/lib/api/operations';
import { listSales } from '@/lib/api/sales';
import { listProducts } from '@/lib/api/products';
import { formatDayMonth, formatMarketplaceLabel, formatRub } from '@/lib/format';

function inPeriod(iso: string, fromYmd: string, toYmd: string): boolean {
  const day = iso.slice(0, 10);
  return day >= fromYmd && day <= toYmd;
}

export default function SalesPage() {
  const { periodFrom, periodTo, marketplace } = useFilters();
  const [selected, setSelected] = useState<SelectedOperation | null>(null);
  const productsQ = useQuery({ queryKey: ['products'], queryFn: listProducts });
  const salesQ = useQuery({ queryKey: ['sales'], queryFn: listSales });

  const detailsQ = useQuery({
    queryKey: ['operation', selected?.type, selected?.id],
    queryFn: () => {
      if (!selected) throw new Error('operation not selected');
      return fetchOperationDetails(selected.type, selected.id);
    },
    enabled: !!selected,
  });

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
        saleId: r.id,
        date: r.soldAt,
        marketplace: r.marketplace,
        productName: productName(i.productId),
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    );

  const tablePage = useTablePage(lines, undefined, `${periodFrom}|${periodTo}|${marketplace}`);

  return (
    <div className="space-y-6">
      <SaleForm products={productsQ.data ?? []} />
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <span className="dot-accent" />
              Продажи
            </div>
            <div className="card-sub">
              Площадка: {marketplace === 'ALL' ? 'все' : formatMarketplaceLabel(marketplace)} · {periodFrom} —{' '}
              {periodTo}. Клик по строке — расчёт FIFO и прибыль.
            </div>
          </div>
        </div>
        <div className="table-wrap">
          <table className="min-w-[560px]">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Площадка</th>
                <th>Товар</th>
                <th className="num">Количество</th>
                <th className="num">Цена за единицу</th>
              </tr>
            </thead>
            <tbody data-testid="sales-table">
              {salesQ.isLoading ? (
                <tr>
                  <td colSpan={5}>Загрузка…</td>
                </tr>
              ) : null}
              {tablePage.slice.map((row) => (
                <tr
                  key={row.key}
                  className="cursor-pointer"
                  onClick={() =>
                    setSelected({
                      type: 'sale',
                      id: row.saleId,
                      label: `Продажа · ${row.productName}`,
                    })
                  }
                >
                  <td className="num">{formatDayMonth(row.date)}</td>
                  <td>{formatMarketplaceLabel(row.marketplace)}</td>
                  <td>{row.productName}</td>
                  <td className="num">{row.quantity}</td>
                  <td className="num strong">{formatRub(row.unitPrice)}</td>
                </tr>
              ))}
              {!salesQ.isLoading && lines.length === 0 ? (
                <tr>
                  <td colSpan={5}>Нет продаж по фильтру</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={tablePage.page}
          totalPages={tablePage.totalPages}
          totalItems={tablePage.totalItems}
          pageSize={tablePage.pageSize}
          onPageChange={tablePage.setPage}
        />
      </div>

      <DetailPanel
        open={!!selected}
        onClose={() => setSelected(null)}
        loading={detailsQ.isLoading}
        title={selected?.label ?? 'Детали продажи'}
        payload={detailsQ.data ?? null}
        error={detailsQ.isError ? 'Не удалось загрузить детали' : null}
      />
    </div>
  );
}