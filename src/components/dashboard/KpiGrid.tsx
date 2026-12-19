import type { DashboardKpi } from '@/lib/api/dashboard';
import { formatRub } from '@/lib/format';

const CARDS: Array<{
  key: keyof DashboardKpi;
  label: string;
  variant: 'cyan' | 'magenta' | 'lime' | 'orange';
  hint?: string;
}> = [
  { key: 'revenue', label: 'Выручка', variant: 'cyan', hint: 'за период' },
  { key: 'cogs', label: 'COGS', variant: 'magenta', hint: 'Себестоимость реализованного' },
  { key: 'expenses', label: 'Расходы', variant: 'orange', hint: 'Комиссия · Логистика · Реклама' },
  { key: 'netProfit', label: 'Чистая прибыль', variant: 'lime' },
];

export function KpiGrid({ kpi }: { kpi: DashboardKpi }) {
  const margin = kpi.marginPercent;
  return (
    <div className="kpi-grid" data-testid="kpi-grid">
      {CARDS.map((c) => {
        const raw = kpi[c.key];
        const value =
          c.key === 'netProfit' ? (
            <>
              {formatRub(raw).replace(/\s?₽/, '')}
              <span className="unit">₽</span>
            </>
          ) : (
            <>
              {formatRub(raw).replace(/\s?₽/, '')}
              <span className="unit">₽</span>
            </>
          );
        return (
          <div key={c.key} className={`kpi ${c.variant}`} data-testid={`kpi-${c.key}`}>
            <div className="kpi-label">{c.label}</div>
            <div className="kpi-value">{value}</div>
            <div className="kpi-delta">
              {c.key === 'netProfit' ? (
                <span className="delta-up">Маржинальность {margin}%</span>
              ) : (
                c.hint
              )}
            </div>
          </div>
        );
      })}
      <div className="kpi cyan hidden xl:block" data-testid="kpi-inventoryValue">
        <div className="kpi-label">Остатки</div>
        <div className="kpi-value">
          {formatRub(kpi.inventoryValue).replace(/\s?₽/, '')}
          <span className="unit">₽</span>
        </div>
        <div className="kpi-delta">Стоимость на складе</div>
      </div>
      <div className="kpi purple hidden xl:block" data-testid="kpi-marginPercent">
        <div className="kpi-label">Маржа</div>
        <div className="kpi-value">
          {margin}
          <span className="unit">%</span>
        </div>
      </div>
    </div>
  );
}