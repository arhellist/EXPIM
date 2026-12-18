'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type MarketplaceFilter = 'ALL' | 'OZON' | 'WB';

export type FiltersState = {
  marketplace: MarketplaceFilter;
  setMarketplace: (value: MarketplaceFilter) => void;
  periodFrom: string;
  periodTo: string;
  setPeriod: (from: string, to: string) => void;
};

const FiltersContext = createContext<FiltersState | null>(null);

const DEFAULT_FROM = '2025-12-01';
const DEFAULT_TO = '2025-12-07';

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [marketplace, setMarketplace] = useState<MarketplaceFilter>('ALL');
  const [periodFrom, setPeriodFrom] = useState(DEFAULT_FROM);
  const [periodTo, setPeriodTo] = useState(DEFAULT_TO);

  const value = useMemo(
    () => ({
      marketplace,
      setMarketplace,
      periodFrom,
      periodTo,
      setPeriod: (from: string, to: string) => {
        setPeriodFrom(from);
        setPeriodTo(to);
      },
    }),
    [marketplace, periodFrom, periodTo],
  );

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

export function useFilters(): FiltersState {
  const ctx = useContext(FiltersContext);
  if (!ctx) {
    throw new Error('useFilters must be used within FiltersProvider');
  }
  return ctx;
}