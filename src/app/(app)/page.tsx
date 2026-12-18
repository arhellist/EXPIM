'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { DashboardCharts } from '@/components/dashboard/Charts';
import { KpiGrid } from '@/components/dashboard/KpiGrid';
import { useFilters } from '@/components/layout/FiltersProvider';
import { DetailPanel, type SelectedOperation } from '@/components/shared/DetailPanel';
import { fetchDashboard } from '@/lib/api/dashboard';
import { fetchOperationDetails } from '@/lib/api/operations';
import { listPurchases } from '@/lib/api/purchases';
import { listSales } from '@/lib/api/sales';

export default function DashboardPage() {
  const { periodFrom, periodTo, marketplace } = useFilters();
  const mp = marketplace === 'ALL' ? undefined : marketplace;

  const dashboardQ = useQuery({
    queryKey: ['dashboard', periodFrom, periodTo, marketplace],
    queryFn: () => fetchDashboard(periodFrom, periodTo, mp),
  });

  const salesQ = useQuery({ queryKey: ['sales'], queryFn: listSales });
  const purchasesQ = useQuery({ queryKey: ['purchases'], queryFn: listPurchases });

  const [selected, setSelected] = useState<SelectedOperation | null>(null);
  const detailsQ = useQuery({
    queryKey: ['operation', selected?.type, selected?.id],
    queryFn: () => {
      if (!selected) throw new Error('operation not selected');
      return fetchOperationDetails(selected.type, selected.id);
    },
    enabled: !!selected,
  });

  const operations = useMemo(() => {
    const rows: Array<SelectedOperation & { sortKey: string; sub: string }> = [];
    for (const s of salesQ.data ?? []) {
      rows.push({
        type: 'sale',
        id: s.id,
        label: `Продажа ${s.marketplace}`,
        sortKey: s.soldAt,
        sub: s.externalSaleId ?? s.id.slice(0, 8),
      });
    }
    for (const p of purchasesQ.data ?? []) {
      rows.push({
        type: 'purchase',
        id: p.id,
        label: 'Поступление',
        sortKey: p.receivedAt,
        sub: p.documentNumber ?? p.id.slice(0, 8),
      });
    }
    return rows.sort((a, b) => b.sortKey.localeCompare(a.sortKey)).slice(0, 12);
  }, [salesQ.data, purchasesQ.data]);

  return (
    <div className="space-y-6">
      <PageHeader />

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

      <section>
        <h2 className="mb-2 font-display text-lg text-white">Последние операции</h2>
        <div className="overflow-x-auto rounded-expim border border-expim-border">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-expim-bg1 text-expim-text-secondary">
              <tr>
                <th className="px-4 py-2 text-left">Тип</th>
                <th className="px-4 py-2 text-left">ID</th>
              </tr>
            </thead>
            <tbody data-testid="operations-table">
              {operations.map((op) => (
                <tr
                  key={`${op.type}-${op.id}`}
                  className="cursor-pointer border-t border-expim-border/50 hover:bg-white/5"
                  data-testid="operation-row"
                  onClick={() => setSelected({ type: op.type, id: op.id, label: op.label })}
                >
                  <td className="px-4 py-2">{op.label}</td>
                  <td className="px-4 py-2 font-mono text-xs">{op.sub}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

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

function PageHeader() {
  return (
    <div>
      <h1 className="font-display text-2xl text-white">Дашборд</h1>
      <p className="text-expim-text-secondary">Управленческие KPI и динамика</p>
    </div>
  );
}