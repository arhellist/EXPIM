'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { TablePagination } from '@/components/shared/TablePagination';
import { useTablePage } from '@/hooks/useTablePage';
import { DashboardCharts } from '@/components/dashboard/Charts';
import { KpiGrid } from '@/components/dashboard/KpiGrid';
import { useFilters } from '@/components/layout/FiltersProvider';
import { DetailPanel, type SelectedOperation } from '@/components/shared/DetailPanel';
import { fetchDashboard } from '@/lib/api/dashboard';
import { fetchOperationDetails } from '@/lib/api/operations';
import { formatDayMonth, formatMarketplaceLabel, formatRub } from '@/lib/format';

export default function DashboardPage() {
  const { periodFrom, periodTo, marketplace } = useFilters();
  const mp = marketplace === 'ALL' ? undefined : marketplace;

  const dashboardQ = useQuery({
    queryKey: ['dashboard', periodFrom, periodTo, marketplace],
    queryFn: () => fetchDashboard(periodFrom, periodTo, mp),
  });

  const [selected, setSelected] = useState<SelectedOperation | null>(null);
  const detailsQ = useQuery({
    queryKey: ['operation', selected?.type, selected?.id],
    queryFn: () => {
      if (!selected) throw new Error('operation not selected');
      return fetchOperationDetails(selected.type, selected.id);
    },
    enabled: !!selected,
  });

  const lines = dashboardQ.data?.recentSaleLines ?? [];
  const tablePage = useTablePage(lines, undefined, `${periodFrom}|${periodTo}|${marketplace}`);

  return (
    <div className="space-y-6">
      {dashboardQ.isLoading ? <p className="text-expim-text-secondary">Загрузка дашборда…</p> : null}
      {dashboardQ.isError ? (
        <p className="text-expim-magenta">Ошибка загрузки дашборда</p>
      ) : null}
      {dashboardQ.data ? (
        <>
          <KpiGrid kpi={dashboardQ.data.kpi} />
          <DashboardCharts data={dashboardQ.data} />
        </>
      ) : null}

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <span className="dot-accent" />
              Последние операции
            </h2>
            <div className="card-sub">Детализация по каждой продаже</div>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Площадка</th>
                <th>Товар</th>
                <th className="num">Кол-во</th>
                <th className="num">Цена</th>
                <th className="num">COGS</th>
                <th className="num">Расходы</th>
                <th className="num">Прибыль</th>
              </tr>
            </thead>
            <tbody data-testid="operations-table">
              {tablePage.slice.map((row) => {
                const profit = Number(row.profit);
                return (
                  <tr
                    key={row.saleItemId}
                    className="cursor-pointer"
                    data-testid="operation-row"
                    onClick={() =>
                      setSelected({
                        type: 'sale',
                        id: row.saleId,
                        label: `Продажа · ${row.productName}`,
                      })
                    }
                  >
                    <td>{formatDayMonth(row.soldAt)}</td>
                    <td>
                      <span className={row.marketplace === 'OZON' ? 'tag-ozon' : 'tag-wb'}>
                        {formatMarketplaceLabel(row.marketplace)}
                      </span>
                    </td>
                    <td className="strong">{row.productName}</td>
                    <td className="num">{row.quantity}</td>
                    <td className="num">{formatRub(row.revenue)}</td>
                    <td className="num">{formatRub(row.cogs)}</td>
                    <td className="num">{formatRub(row.expenses)}</td>
                    <td className={`num ${profit >= 0 ? 'profit-pos' : 'profit-neg'}`}>
                      {profit >= 0 ? '+' : ''}
                      {formatRub(profit)}
                    </td>
                  </tr>
                );
              })}
              {!dashboardQ.isLoading && lines.length === 0 ? (
                <tr>
                  <td colSpan={8}>Нет продаж в периоде</td>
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
        title={selected?.label ?? 'Детали'}
        payload={detailsQ.data ?? null}
        error={detailsQ.isError ? 'Не удалось загрузить детали' : null}
      />
    </div>
  );
}