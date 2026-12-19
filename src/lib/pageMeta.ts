export function getPageMeta(pathname: string | null | undefined): { title: string; crumb: string } {
  const p = pathname ?? '/';
  const routes: Array<{ match: (path: string) => boolean; title: string; crumb: string }> = [
    { match: (p) => p === '/', title: 'Дашборд', crumb: '/ обзор показателей' },
    { match: (p) => p.startsWith('/reports'), title: 'Отчёты', crumb: '/ P&L и маржинальность' },
    { match: (p) => p.startsWith('/purchases'), title: 'Поступления', crumb: '/ закупки и лоты' },
    { match: (p) => p.startsWith('/sales'), title: 'Продажи', crumb: '/ маркетплейсы' },
    { match: (p) => p.startsWith('/expenses'), title: 'Расходы', crumb: '/ комиссия и логистика' },
    { match: (p) => p.startsWith('/returns'), title: 'Возвраты', crumb: '/ корректировки' },
    { match: (p) => p.startsWith('/inventory'), title: 'Остатки', crumb: '/ партии закупок' },
    { match: (p) => p.startsWith('/integrations'), title: 'Интеграции', crumb: '/ sync Ozon · WB' },
  ];
  return routes.find((r) => r.match(p)) ?? { title: 'EXPIM', crumb: '' };
}