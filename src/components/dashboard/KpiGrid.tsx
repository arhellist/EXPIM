import type { DashboardKpi } from '@/lib/api/dashboard';
import { formatRub } from '@/lib/format';

const CARDS: Array<{
  key: keyof DashboardKpi;
  label: string;
  accent: 'cyan' | 'magenta' | 'lime';
  isPercent?: boolean;
}> = [
  { key: 'revenue', label: 'Выручка', accent: 'cyan' },
  { key: 'cogs', label: 'COGS', accent: 'magenta' },
  { key: 'expenses', label: 'Расходы', accent: 'lime' },
  { key: 'netProfit', label: 'Чистая прибыль', accent: 'cyan' },
  { key: 'marginPercent', label: 'Маржа', accent: 'magenta', isPercent: true },
  { key: 'inventoryValue', label: 'Остатки', accent: 'lime' },
];

const accentClass = {
  cyan: 'border-expim-cyan/40 shadow-[0_0_20px_rgba(0,229,255,0.12)]',
  magenta: 'border-expim-magenta/40 shadow-[0_0_20px_rgba(255,43,214,0.12)]',
  lime: 'border-expim-lime/40 shadow-[0_0_20px_rgba(200,255,0,0.08)]',
};

export function KpiGrid({ kpi }: { kpi: DashboardKpi }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" data-testid="kpi-grid">
      {CARDS.map((c) => {
        const raw = kpi[c.key];
        const value = c.isPercent ? `${raw}%` : formatRub(raw);
        return (
          <div
            key={c.key}
            className={`rounded-expim border bg-expim-card px-4 py-3 backdrop-blur ${accentClass[c.accent]}`}
            data-testid={`kpi-${c.key}`}
          >
            <KpiLabel label={c.label} />
            <div className="font-mono text-xl text-white">{value}</div>
          </div>
        );
      })}
    </div>
  );
}

function KpiLabel({ label }: { label: string }) {
  return <div className="text-xs text-expim-text-secondary">{label}</div>;
}