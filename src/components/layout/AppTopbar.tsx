'use client';

import { usePathname } from 'next/navigation';
import { useFilters, type MarketplaceFilter } from '@/components/layout/FiltersProvider';
import { useNavigation } from '@/components/layout/NavigationProvider';
import { getPageMeta } from '@/lib/pageMeta';
import { DateInput } from '@/components/shared/DateInput';
import { formatDayMonth } from '@/lib/format';

const MP_OPTIONS: { id: MarketplaceFilter; label: string; pillClass?: string }[] = [
  { id: 'ALL', label: 'Все площадки' },
  { id: 'OZON', label: 'Ozon', pillClass: 'pill-cyan' },
  { id: 'WB', label: 'WB', pillClass: 'pill-magenta' },
];

export function AppTopbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();
  const { pendingHref } = useNavigation();
  const { title, crumb } = getPageMeta(pendingHref ?? pathname);
  const { marketplace, setMarketplace, periodFrom, periodTo, setPeriod } = useFilters();
  const periodLabel = `${formatDayMonth(periodFrom)} — ${formatDayMonth(periodTo)}`;

  return (
    <header className="topbar">
      <button type="button" className="pill md:hidden" aria-label="Открыть меню" onClick={onMenuClick}>
        ☰
      </button>
      <div className="page-title">
        <span>{title}</span>
        {crumb ? <span className="crumb">{crumb}</span> : null}
      </div>
      <div className="topbar-controls">
        <div className="flex flex-wrap items-center gap-2" data-testid="period-filters">
          <span className="pill active hidden sm:inline-flex">{periodLabel}</span>
          <DateInput
            value={periodFrom}
            onChange={(e) => setPeriod(e.target.value, periodTo)}
            className="rounded-full border border-expim-border bg-black/30 px-3 py-1.5 text-xs text-white"
            aria-label="Начало периода"
          />
          <span className="text-expim-text-secondary">—</span>
          <DateInput
            value={periodTo}
            onChange={(e) => setPeriod(periodFrom, e.target.value)}
            className="rounded-full border border-expim-border bg-black/30 px-3 py-1.5 text-xs text-white"
            aria-label="Конец периода"
          />
        </div>
        <div className="flex gap-2" data-testid="marketplace-pills">
          {MP_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`pill ${opt.pillClass ?? ''} ${marketplace === opt.id ? 'active' : ''}`}
              data-marketplace={opt.id}
              onClick={() => setMarketplace(opt.id)}
            >
              {opt.id !== 'ALL' ? <span className="dot" /> : null}
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <span data-testid="active-marketplace" className="sr-only">
        {marketplace}
      </span>
    </header>
  );
}