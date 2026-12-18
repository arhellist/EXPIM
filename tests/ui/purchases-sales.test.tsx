/**
 * @vitest-environment jsdom
 */
import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PurchasesPage from '@/app/(app)/purchases/page';
import SalesPage from '@/app/(app)/sales/page';
import { FiltersProvider } from '@/components/layout/FiltersProvider';
import { PurchaseForm } from '@/components/purchases/PurchaseForm';
import { SaleForm } from '@/components/sales/SaleForm';

const products = [
  { id: 'p-a', sku: 'SKU-A', name: 'Товар А' },
  { id: 'p-b', sku: 'SKU-B', name: 'Товар Б' },
];

import type { ReactNode } from 'react';

function wrapper(ui: ReactNode, withFilters = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const inner = withFilters ? <FiltersProvider>{ui}</FiltersProvider> : ui;
  return <QueryClientProvider client={client}>{inner}</QueryClientProvider>;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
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
                  documentNumber: 'PR-A-01',
                  comment: null,
                  items: [{ id: 'i1', productId: 'p-a', quantity: 1, unitCost: '800.00', lot: { quantityRemaining: 0 } }],
                },
              ],
            }),
        }),
    );
    render(wrapper(<PurchasesPage />, true));
    await waitFor(() => expect(screen.getByTestId('purchases-table')).toHaveTextContent('PR-A-01'));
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

    render(wrapper(<PurchaseForm products={products} />));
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
              details: { sku: 'SKU-B' },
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
    render(wrapper(<SalesPage />, true));
    await waitFor(() => expect(screen.getByTestId('sales-table')).toHaveTextContent('seed-sale'));
  });

  it('A08.5 — quantity 0 блокирует submit purchase', () => {
    // @acceptance A08.5
    render(wrapper(<PurchaseForm products={products} />));
    fireEvent.change(screen.getByTestId('purchase-qty'), { target: { value: '0' } });
    expect(screen.getByTestId('purchase-submit')).toBeDisabled();
  });
});