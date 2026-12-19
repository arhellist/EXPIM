/** Дата DD.MM в часовом поясе Москвы (как в тестовом задании). */
export function formatDayMonth(isoOrYmd: string): string {
  const d = new Date(isoOrYmd);
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'Europe/Moscow',
  }).format(d);
}

/** Подпись маркетплейса для таблиц. */
export function formatMarketplaceLabel(code: string): string {
  if (code === 'OZON') return 'Ozon';
  if (code === 'WB') return 'WB';
  return code;
}

/** Формат денег в рублях для UI. */
export function formatRub(value: number | string): string {
  const n = typeof value === 'string' ? Number(value) : value;
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 2,
  }).format(n);
}