/**
 * @vitest-environment jsdom
 */
import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import PurchasesPage from '@/app/(app)/purchases/page';
import SalesPage from '@/app/(app)/sales/page';
import { FiltersProvider } from '@/components/layout/FiltersProvider';
import { PurchaseForm } from '@/components/purchases/PurchaseForm';
import { SaleForm } from '@/components/sales/SaleForm';
import { SEED_CATALOG } from '../../prisma/seedCatalog';

const products = [
  { id: 'p-a', sku: SEED_CATALOG.products.thermos.sku, name: SEED_CATALOG.products.thermos.name },
  { id: 'p-b', sku: SEED_CATALOG.products.spatulas.sku, name: SEED_CATALOG.products.spatulas.name },
];

/** Период, в который попадают моки §12 в тестах UI. */
const SEED_UI_PERIOD = { from: '2025-12-01', to: '2025-12-31' };

function wrapper(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return (
    <QueryClientProvider client={client}>
      <FiltersProvider initialPeriod={SEED_UI_PERIOD}>{ui}</FiltersProvider>
    </QueryClientProvider>
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
});

describe('purchases & sales UI', () => {
  it('A08.1 — таблица поступлений из API', async () => {
    // @acceptance A08.1
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          text: async () => JSON.stringify({ products }),
        })
        .mockResolvedValueOnce({
          ok: true,
          text: async () =>
            JSON.stringify({
              items: [
                {
                  id: 'r-seed',
                  receivedAt: '2025-12-01T00:00:00+03:00',
                  documentNumber: SEED_CATALOG.documents.receiptThermos1,
                  comment: null,
                  items: [{ id: 'i1', productId: 'p-a', quantity: 1, unitCost: '800.00', lot: { quantityRemaining: 0 } }],
                },
              ],
            }),
        }),
    );
    render(wrapper(<PurchasesPage />));
    await waitFor(() =>
      expect(screen.getByTestId('purchases-table')).toHaveTextContent(SEED_CATALOG.products.thermos.name),
    );
  });

  it('A08.2 — submit purchase вызывает POST', async () => {
    // @acceptance A08.2
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () =>
        JSON.stringify({
          id: 'r1',
          receivedAt: '2025-12-08T00:00:00+03:00',
          documentNumber: 'UI-1',
          items: [],
        }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <FiltersProvider initialPeriod={{ from: '2025-12-01', to: '2025-12-08' }}>
          <PurchaseForm products={products} />
        </FiltersProvider>
      </QueryClientProvider>,
    );
    fireEvent.change(screen.getByDisplayValue('2025-12-08'), { target: { value: '2025-12-09' } });
    const select = screen.getAllByRole('combobox')[0];
    fireEvent.change(select, { target: { value: 'p-b' } });
    fireEvent.click(screen.getByTestId('purchase-submit'));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [, init] = fetchMock.mock.calls.find((c) => String(c[0]).includes('/api/purchases')) ?? [];
    expect(init?.method).toBe('POST');
  });

  it('A08.3 — sale 409 показывает сообщение остатка', async () => {
    // @acceptance A08.3
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 409,
        text: async () =>
          JSON.stringify({
            error: {
              code: 'INSUFFICIENT_STOCK',
              message: 'Insufficient stock',
              details: { sku: SEED_CATALOG.products.spatulas.sku },
            },
          }),
      }),
    );

    render(wrapper(<SaleForm products={products} />));
    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[1], { target: { value: 'p-b' } });
    fireEvent.change(screen.getByTestId('sale-qty'), { target: { value: '9999' } });
    fireEvent.click(screen.getByTestId('sale-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('sale-stock-error')).toHaveTextContent(/Недостаточно остатка/);
      expect(screen.getByTestId('sale-stock-error')).toHaveTextContent(/409/);
    });
  });

  it('A08.4 — таблица продаж из API', async () => {
    // @acceptance A08.4
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          text: async () => JSON.stringify({ products }),
        })
        .mockResolvedValueOnce({
          ok: true,
          text: async () =>
            JSON.stringify({
              items: [
                {
                  id: 's1',
                  marketplace: 'OZON',
                  soldAt: '2025-12-05T00:00:00+03:00',
                  externalSaleId: 'seed-sale',
                  items: [{ id: 'si', productId: 'p-a', quantity: 2, unitPrice: '1500.00', lineTotal: '3000.00' }],
                },
              ],
            }),
        }),
    );
    render(wrapper(<SalesPage />));
    await waitFor(() => expect(screen.getByTestId('sales-table')).toHaveTextContent('Ozon'));
  });

  it('A08.5 — quantity 0 блокирует submit purchase', () => {
    // @acceptance A08.5
    render(wrapper(<PurchaseForm products={products} />));
    fireEvent.change(screen.getByTestId('purchase-qty'), { target: { value: '0' } });
    expect(screen.getByTestId('purchase-submit')).toBeDisabled();
  });
});