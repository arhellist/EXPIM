const MSK = 'Europe/Moscow';

/** Календарный день YYYY-MM-DD по Москве. */
export function mskYmd(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: MSK }).format(date);
}

/** Дефолт: последние 30 календарных дней по MSK, конец — сегодня. */
export function defaultPeriod(): { from: string; to: string } {
  const to = mskYmd();
  const anchor = new Date();
  anchor.setDate(anchor.getDate() - 29);
  return { from: mskYmd(anchor), to };
}

const STORAGE_KEY = 'expim.filters.v2';

export type StoredFilters = {
  periodFrom: string;
  periodTo: string;
  marketplace: 'ALL' | 'OZON' | 'WB';
};

export function loadStoredFilters(): StoredFilters | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as StoredFilters;
    if (!data.periodFrom || !data.periodTo) return null;
    if (data.periodFrom > data.periodTo) return null;
    return data;
  } catch {
    return null;
  }
}

export function saveStoredFilters(state: StoredFilters): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    void 0;
  }
}

export function normalizePeriod(from: string, to: string): { from: string; to: string } {
  if (from <= to) return { from, to };
  return { from: to, to: from };
}

/** Расширить период, чтобы включить дату операции (YYYY-MM-DD). */
export function periodIncludingDay(
  from: string,
  to: string,
  dayYmd: string,
): { from: string; to: string } {
  let f = from;
  let t = to;
  if (dayYmd < f) f = dayYmd;
  if (dayYmd > t) t = dayYmd;
  return { from: f, to: t };
}