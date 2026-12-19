'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useFilters } from '@/components/layout/FiltersProvider';
import { DetailPanel, type SelectedOperation } from '@/components/shared/DetailPanel';
import { fetchOperationDetails } from '@/lib/api/operations';
import { fetchMarketplaceReport, fetchProductReport } from '@/lib/api/reports';
import { TablePagination } from '@/components/shared/TablePagination';
import { useTablePage } from '@/hooks/useTablePage';
import { formatRub } from '@/lib/format';

type Tab = 'products' | 'marketplaces';

export default function ReportsPage() {
  const { periodFrom, periodTo, marketplace } = useFilters();
  const mp = marketplace === 'ALL' ? undefined : marketplace;
  const [tab, setTab] = useState<Tab>('products');
  const [selected, setSelected] = useState<SelectedOperation | null>(null);

  const productsQ = useQuery({
    queryKey: ['reports-products', periodFrom, periodTo, marketplace],
    queryFn: () => fetchProductReport(periodFrom, periodTo, mp),
    enabled: tab === 'products',
  });

  const mpQ = useQuery({
    queryKey: ['reports-mp', periodFrom, periodTo],
    queryFn: () => fetchMarketplaceReport(periodFrom, periodTo),
    enabled: tab === 'marketplaces',
  });

  const detailsQ = useQuery({
    queryKey: ['operation', selected?.type, selected?.id],
    queryFn: () => {
      if (!selected) throw new Error('operation not selected');
      return fetchOperationDetails(selected.type, selected.id);
    },
    enabled: !!selected,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-white">Отчёты</h1>
        <p className="mt-1 text-sm text-expim-text-secondary">
          Сводка за период из шапки. Чтобы увидеть расчёт FIFO по конкретной продаже — дашборд или раздел
          «Продажи», клик по строке.
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className={`pill ${tab === 'products' ? 'pill-active' : ''}`}
          onClick={() => setTab('products')}
        >
          По товарам
        </button>
        <button
          type="button"
          className={`pill ${tab === 'marketplaces' ? 'pill-active' : ''}`}
          data-testid="reports-tab-marketplaces"
          onClick={() => setTab('marketplaces')}
        >
          По маркетплейсам
        </button>
      </div>

      {tab === 'products' ? (
        <ReportTable
          testId="reports-products-table"
          loading={productsQ.isLoading}
          pageResetKey={`products-${periodFrom}-${periodTo}-${marketplace}`}
          headers={['SKU', 'Товар', 'Выручка', 'COGS', 'Расходы', 'Прибыль']}
          rows={(productsQ.data ?? []).map((r) => [
            r.sku,
            r.name,
            formatRub(r.revenue),
            formatRub(r.cogs),
            formatRub(r.expenses),
            formatRub(r.netProfit),
          ])}
        />
      ) : (
        <ReportTable
          testId="reports-marketplaces-table"
          loading={mpQ.isLoading}
          pageResetKey={`mp-${periodFrom}-${periodTo}`}
          headers={['МП', 'Выручка', 'COGS', 'Расходы', 'Прибыль']}
          rows={(mpQ.data ?? []).map((r) => [
            r.marketplace,
            formatRub(r.revenue),
            formatRub(r.cogs),
            formatRub(r.expenses),
            formatRub(r.netProfit),
          ])}
        />
      )}

      <DetailPanel
        open={!!selected}
        onClose={() => setSelected(null)}
        loading={detailsQ.isLoading}
        title={selected?.label ?? 'Детали'}
        payload={detailsQ.data ?? null}
        error={null}
      />
    </div>
  );
}

const METRIC_HEADERS = new Set(['Выручка', 'COGS', 'Расходы', 'Прибыль']);

function ReportTable({
  testId,
  loading,
  headers,
  rows,
  pageResetKey,
}: {
  testId: string;
  loading: boolean;
  headers: string[];
  rows: string[][];
  pageResetKey: string;
}) {
  const tablePage = useTablePage(rows, undefined, pageResetKey);

  if (loading) return <p className="text-expim-text-secondary">Загрузка отчёта…</p>;
  return (
    <div className="overflow-x-auto rounded-expim border border-expim-border">
      <table className="w-full text-sm" data-testid={testId}>
        <thead className="sticky top-0 bg-expim-bg1 text-expim-text-secondary">
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                className={`px-4 py-2 ${METRIC_HEADERS.has(h) ? 'num-center' : 'text-left'}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tablePage.slice.map((cells, i) => (
            <tr key={i} className="border-t border-expim-border/50">
              {cells.map((c, j) => (
                <td
                  key={j}
                  className={`px-4 py-2 ${METRIC_HEADERS.has(headers[j] ?? '') ? 'num-center font-mono' : 'text-left'}`}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <TablePagination
        page={tablePage.page}
        totalPages={tablePage.totalPages}
        totalItems={tablePage.totalItems}
        pageSize={tablePage.pageSize}
        onPageChange={tablePage.setPage}
      />
    </div>
  );
}