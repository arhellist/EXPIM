'use client';

import { useMemo, useState } from 'react';
import { TablePagination } from '@/components/shared/TablePagination';
import { useTablePage } from '@/hooks/useTablePage';
import { useQuery } from '@tanstack/react-query';
import { PurchaseForm } from '@/components/purchases/PurchaseForm';
import { useFilters } from '@/components/layout/FiltersProvider';
import { DetailPanel, type SelectedOperation } from '@/components/shared/DetailPanel';
import { fetchOperationDetails } from '@/lib/api/operations';
import { listPurchases } from '@/lib/api/purchases';
import { listProducts } from '@/lib/api/products';
import { formatDayMonth, formatRub } from '@/lib/format';

function inPeriod(iso: string, fromYmd: string, toYmd: string): boolean {
  const day = iso.slice(0, 10);
  return day >= fromYmd && day <= toYmd;
}

export default function PurchasesPage() {
  const { periodFrom, periodTo } = useFilters();
  const [selected, setSelected] = useState<SelectedOperation | null>(null);
  const productsQ = useQuery({ queryKey: ['products'], queryFn: listProducts });
  const purchasesQ = useQuery({ queryKey: ['purchases'], queryFn: listPurchases });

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

  const lines = (purchasesQ.data ?? [])
    .filter((r) => inPeriod(r.receivedAt, periodFrom, periodTo))
    .flatMap((r) =>
      r.items.map((i) => ({
        key: i.id,
        receiptId: r.id,
        documentNumber: r.documentNumber,
        date: r.receivedAt,
        productName: productName(i.productId),
        quantity: i.quantity,
        unitCost: i.unitCost,
      })),
    );

  const tablePage = useTablePage(lines, undefined, `${periodFrom}|${periodTo}`);

  return (
    <div className="space-y-6">
      <PurchaseForm products={productsQ.data ?? []} />
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">
              <span className="dot-accent" />
              Поступления за период
            </div>
            <div className="card-sub">
              {periodFrom} — {periodTo}. Клик по строке — партии и остаток лота.
            </div>
          </div>
        </div>
        <div className="table-wrap">
          <table className="min-w-[520px]">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Товар</th>
                <th className="num">Количество</th>
                <th className="num">Цена закупки</th>
              </tr>
            </thead>
            <tbody data-testid="purchases-table">
              {purchasesQ.isLoading ? (
                <tr>
                  <td colSpan={4}>Загрузка…</td>
                </tr>
              ) : null}
              {tablePage.slice.map((row) => (
                <tr
                  key={row.key}
                  className="cursor-pointer"
                  onClick={() =>
                    setSelected({
                      type: 'purchase',
                      id: row.receiptId,
                      label: row.documentNumber
                        ? `Поступление · ${row.documentNumber}`
                        : `Поступление · ${formatDayMonth(row.date)}`,
                    })
                  }
                >
                  <td className="num">{formatDayMonth(row.date)}</td>
                  <td>{row.productName}</td>
                  <td className="num">{row.quantity}</td>
                  <td className="num strong">{formatRub(row.unitCost)}</td>
                </tr>
              ))}
              {!purchasesQ.isLoading && lines.length === 0 ? (
                <tr>
                  <td colSpan={4}>Нет поступлений в выбранном периоде</td>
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
        title={selected?.label ?? 'Детали поступления'}
        payload={detailsQ.data ?? null}
        error={detailsQ.isError ? 'Не удалось загрузить детали' : null}
      />
    </div>
  );
}