'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  defaultPeriod,
  loadStoredFilters,
  normalizePeriod,
  saveStoredFilters,
} from '@/lib/period';

export type MarketplaceFilter = 'ALL' | 'OZON' | 'WB';

export type FiltersState = {
  marketplace: MarketplaceFilter;
  setMarketplace: (value: MarketplaceFilter) => void;
  periodFrom: string;
  periodTo: string;
  setPeriod: (from: string, to: string) => void;
};

const FiltersContext = createContext<FiltersState | null>(null);

export type FiltersProviderProps = {
  children: ReactNode;
  /** Тесты: фиксированный период без чтения localStorage. */
  initialPeriod?: { from: string; to: string };
};

export function FiltersProvider({ children, initialPeriod }: FiltersProviderProps) {
  const boot = initialPeriod ?? defaultPeriod();
  const [marketplace, setMarketplaceState] = useState<MarketplaceFilter>('ALL');
  const [periodFrom, setPeriodFrom] = useState(boot.from);
  const [periodTo, setPeriodTo] = useState(boot.to);
  const [ready, setReady] = useState(!!initialPeriod);

  useEffect(() => {
    if (initialPeriod) {
      setReady(true);
      return;
    }
    const stored = loadStoredFilters();
    if (stored) {
      setMarketplaceState(stored.marketplace);
      const { from, to } = normalizePeriod(stored.periodFrom, stored.periodTo);
      setPeriodFrom(from);
      setPeriodTo(to);
    }
    setReady(true);
  }, [initialPeriod]);

  useEffect(() => {
    if (!ready || initialPeriod) return;
    saveStoredFilters({ marketplace, periodFrom, periodTo });
  }, [ready, initialPeriod, marketplace, periodFrom, periodTo]);

  const setMarketplace = useCallback((value: MarketplaceFilter) => {
    setMarketplaceState(value);
  }, []);

  const setPeriod = useCallback((from: string, to: string) => {
    const { from: f, to: t } = normalizePeriod(from, to);
    setPeriodFrom(f);
    setPeriodTo(t);
  }, []);

  const value = useMemo(
    () => ({
      marketplace,
      setMarketplace,
      periodFrom,
      periodTo,
      setPeriod,
    }),
    [marketplace, setMarketplace, periodFrom, periodTo, setPeriod],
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