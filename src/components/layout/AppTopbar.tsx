'use client';

import { useFilters, type MarketplaceFilter } from '@/components/layout/FiltersProvider';

const MP_OPTIONS: { id: MarketplaceFilter; label: string }[] = [
  { id: 'ALL', label: 'Все площадки' },
  { id: 'OZON', label: 'Ozon' },
  { id: 'WB', label: 'WB' },
];

export function AppTopbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const { marketplace, setMarketplace, periodFrom, periodTo, setPeriod } = useFilters();

  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-expim-border bg-expim-bg1/40 px-4 py-3 backdrop-blur-sm md:px-6">
      <button
        type="button"
        className="pill md:hidden"
        aria-label="Открыть меню"
        onClick={onMenuClick}
      >
        ☰
      </button>
      <div className="flex flex-wrap items-center gap-2" data-testid="period-filters">
        <label className="text-xs text-expim-text-secondary">Период</label>
        <input
          type="date"
          value={periodFrom}
          onChange={(e) => setPeriod(e.target.value, periodTo)}
          className="rounded-expim-sm border border-expim-border bg-black/30 px-2 py-1 text-sm"
        />
        <span className="text-expim-text-secondary">—</span>
        <input
          type="date"
          value={periodTo}
          onChange={(e) => setPeriod(periodFrom, e.target.value)}
          className="rounded-expim-sm border border-expim-border bg-black/30 px-2 py-1 text-sm"
        />
      </div>
      <div className="flex flex-wrap gap-2" data-testid="marketplace-pills">
        {MP_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`pill ${marketplace === opt.id ? 'pill-active' : ''}`}
            data-marketplace={opt.id}
            onClick={() => setMarketplace(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <span data-testid="active-marketplace" className="sr-only">
        {marketplace}
      </span>
    </header>
  );
}