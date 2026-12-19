/**
 * @vitest-environment jsdom
 */
import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import DashboardPage from '@/app/(app)/page';
import ReportsPage from '@/app/(app)/reports/page';
import { AppTopbar } from '@/components/layout/AppTopbar';
import { FiltersProvider, useFilters } from '@/components/layout/FiltersProvider';
import { DetailPanel } from '@/components/shared/DetailPanel';
import { SEED_CATALOG } from '../../prisma/seedCatalog';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  AreaChart: ({ children }: { children: ReactNode }) => <div data-testid="line-chart">{children}</div>,
  LineChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  BarChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  PieChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Pie: () => null,
  Cell: () => null,
  Line: () => null,
  Area: () => null,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Legend: () => null,
}));

const dashAll = {
  kpi: {
    revenue: '6900.00',
    cogs: '4000.00',
    expenses: '1290.00',
    grossProfit: '2900.00',
    netProfit: '1610.00',
    marginPercent: '23.33',
    inventoryValue: '2800.00',
  },
  revenueByDay: [{ date: '2025-12-05', revenue: '3000.00' }],
  profitByDay: [{ date: '2025-12-05', profit: '1610.00' }],
  topProducts: [
    { sku: SEED_CATALOG.products.thermos.sku, name: SEED_CATALOG.products.thermos.name, revenue: '4500.00' },
  ],
  topProductsByProfit: [
    { sku: SEED_CATALOG.products.thermos.sku, name: SEED_CATALOG.products.thermos.name, netProfit: '1100.00' },
  ],
  expenseStructure: [{ type: 'COMMISSION', amount: '690.00' }],
  marketplaceBreakdown: [
    { marketplace: 'OZON', revenue: '5400.00', cogs: '3000.00', expenses: '990.00', netProfit: '1410.00' },
    { marketplace: 'WB', revenue: '1500.00', cogs: '1000.00', expenses: '300.00', netProfit: '200.00' },
  ],
  recentSaleLines: [
    {
      saleId: 'sale-1',
      saleItemId: 'si-1',
      soldAt: '2025-12-05T00:00:00+03:00',
      marketplace: 'OZON',
      productName: SEED_CATALOG.products.thermos.name,
      quantity: 2,
      revenue: '3000.00',
      cogs: '1800.00',
      expenses: '550.00',
      profit: '650.00',
    },
  ],
  inventorySummary: {
    totalValue: '2800.00',
    productCount: 2,
    unitCount: 4,
    lines: [{ name: 'A', quantity: 1, value: '1000.00' }],
  },
};

const dashOzon = {
  ...dashAll,
  kpi: { ...dashAll.kpi, revenue: '5400.00', netProfit: '1410.00', marginPercent: '26.11' },
};

function wrap(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={client}>
      <FiltersProvider>{ui}</FiltersProvider>
    </QueryClientProvider>
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('dashboard & reports UI', () => {
  it('A09.1 — KPI оракулы seed на дашборде', async () => {
    // @acceptance A09.1
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (String(url).includes('/api/dashboard')) {
          return Promise.resolve({ ok: true, text: async () => JSON.stringify(dashAll) });
        }
        if (String(url).includes('/api/sales') || String(url).includes('/api/purchases')) {
          return Promise.resolve({ ok: true, text: async () => JSON.stringify({ items: [] }) });
        }
        return Promise.reject(new Error(url));
      }),
    );
    render(wrap(<DashboardPage />));
    await waitFor(() => expect(screen.getByTestId('kpi-revenue')).toHaveTextContent(/6\s?900/));
    expect(screen.getByTestId('kpi-cogs')).toHaveTextContent(/4\s?000/);
    expect(screen.getByTestId('kpi-expenses')).toHaveTextContent(/1\s?290/);
    expect(screen.getByTestId('kpi-netProfit')).toHaveTextContent(/1\s?610/);
    expect(screen.getByTestId('kpi-marginPercent')).toHaveTextContent('23.33%');
  });

  it('A09.2 — KPI Ozon отличается от all', async () => {
    // @acceptance A09.2
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        const u = String(url);
        if (u.includes('/api/dashboard') && u.includes('marketplace=OZON')) {
          return Promise.resolve({ ok: true, text: async () => JSON.stringify(dashOzon) });
        }
        if (u.includes('/api/dashboard')) {
          return Promise.resolve({ ok: true, text: async () => JSON.stringify(dashAll) });
        }
        return Promise.resolve({ ok: true, text: async () => JSON.stringify({ items: [] }) });
      }),
    );
    render(
      wrap(
        <>
          <AppTopbar />
          <DashboardPage />
        </>,
      ),
    );
    await waitFor(() => expect(screen.getByTestId('kpi-revenue')).toHaveTextContent(/6\s?900/));
    fireEvent.click(screen.getByRole('button', { name: 'Ozon' }));
    await waitFor(() => expect(screen.getByTestId('kpi-revenue')).toHaveTextContent(/5\s?400/));
  });

  it('A09.3 — drill-down панель с fifo', async () => {
    // @acceptance A09.3
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        const u = String(url);
        if (u.includes('/api/dashboard')) {
          return Promise.resolve({ ok: true, text: async () => JSON.stringify(dashAll) });
        }
        if (u.includes('/api/operations/sale/sale-1/details')) {
          return Promise.resolve({
            ok: true,
            text: async () =>
              JSON.stringify({
                type: 'sale',
                marketplace: 'OZON',
                soldAt: '2025-12-05T00:00:00+03:00',
                items: [
                  {
                    sku: 'SKU-A',
                    quantity: 2,
                    unitPrice: '1500.00',
                    revenue: '3000.00',
                    fifo: [
                      {
                        quantity: 2,
                        unitCost: '900.00',
                        amount: '1800.00',
                        receivedAt: '2025-12-01T00:00:00+03:00',
                      },
                    ],
                  },
                ],
                expenses: [{ type: 'COMMISSION', amount: '550.00' }],
              }),
          });
        }
        return Promise.resolve({ ok: true, text: async () => JSON.stringify({ items: [] }) });
      }),
    );
    render(wrap(<DashboardPage />));
    await waitFor(() => expect(screen.getAllByTestId('operation-row').length).toBeGreaterThan(0));
    fireEvent.click(screen.getAllByTestId('operation-row')[0]);
    await waitFor(() => {
      expect(screen.getByTestId('detail-panel-body')).toHaveTextContent('Выручка');
    });
  });

  it('A09.4 — отчёт по товарам SKU-A/B', async () => {
    // @acceptance A09.4
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (String(url).includes('/api/reports/products')) {
          return Promise.resolve({
            ok: true,
            text: async () =>
              JSON.stringify({
                rows: [
                  {
                    sku: SEED_CATALOG.products.thermos.sku,
                    name: SEED_CATALOG.products.thermos.name,
                    revenue: '4500.00',
                    cogs: '2800.00',
                    expenses: '600.00',
                    netProfit: '1100.00',
                  },
                  {
                    sku: SEED_CATALOG.products.spatulas.sku,
                    name: SEED_CATALOG.products.spatulas.name,
                    revenue: '2400.00',
                    cogs: '1200.00',
                    expenses: '440.00',
                    netProfit: '760.00',
                  },
                ],
              }),
          });
        }
        return Promise.reject(new Error(String(url)));
      }),
    );
    render(wrap(<ReportsPage />));
    await waitFor(() =>
      expect(screen.getByTestId('reports-products-table')).toHaveTextContent(
        SEED_CATALOG.products.thermos.sku,
      ),
    );
    expect(screen.getByTestId('reports-products-table')).toHaveTextContent(
      SEED_CATALOG.products.spatulas.sku,
    );
  });

  it('A09.5 — смена периода перезапрашивает dashboard', async () => {
    // @acceptance A09.5
    const fetchMock = vi.fn((url: string) => {
      if (String(url).includes('/api/dashboard')) {
        const period = String(url).includes('from=2025-12-10') ? 'next' : 'default';
        return Promise.resolve({
          ok: true,
          text: async () =>
            JSON.stringify({
              ...dashAll,
              kpi: { ...dashAll.kpi, revenue: period === 'next' ? '100.00' : '6900.00' },
            }),
        });
      }
      return Promise.resolve({ ok: true, text: async () => JSON.stringify({ items: [] }) });
    });
    vi.stubGlobal('fetch', fetchMock);

    function PeriodChanger() {
      const { setPeriod } = useFilters();
      return (
        <>
          <button type="button" onClick={() => setPeriod('2025-12-10', '2025-12-15')}>
            shift
          </button>
          <DashboardPage />
        </>
      );
    }
    render(wrap(<PeriodChanger />));
    await waitFor(() => expect(screen.getByTestId('kpi-revenue')).toHaveTextContent(/6\s?900/));
    fireEvent.click(screen.getByText('shift'));
    await waitFor(() => expect(screen.getByTestId('kpi-revenue')).toHaveTextContent(/100/));
  });

  it('A09.6 — вкладка маркетплейсов Ozon+WB', async () => {
    // @acceptance A09.6
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (String(url).includes('/api/reports/marketplaces')) {
          return Promise.resolve({
            ok: true,
            text: async () =>
              JSON.stringify({
                rows: [
                  { marketplace: 'OZON', revenue: '5400.00', cogs: '3000.00', expenses: '990.00', netProfit: '1410.00' },
                  { marketplace: 'WB', revenue: '1500.00', cogs: '1000.00', expenses: '300.00', netProfit: '200.00' },
                ],
              }),
          });
        }
        return Promise.reject(new Error(String(url)));
      }),
    );
    render(wrap(<ReportsPage />));
    fireEvent.click(screen.getByTestId('reports-tab-marketplaces'));
    await waitFor(() => expect(screen.getByTestId('reports-marketplaces-table')).toHaveTextContent('OZON'));
    expect(screen.getByTestId('reports-marketplaces-table')).toHaveTextContent('WB');
  });

  it('A09.7 — закрытие панели по Esc', () => {
    // @acceptance A09.7
    const onClose = vi.fn();
    render(
      <DetailPanel
        open
        onClose={onClose}
        loading={false}
        title="t"
        payload={{ ok: true }}
      />,
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('detail-panel-close'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});