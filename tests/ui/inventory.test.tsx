/**
 * @vitest-environment jsdom
 */
import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import InventoryPage from '@/app/(app)/inventory/page';
import { InventoryTable } from '@/components/inventory/InventoryTable';
import { SEED_CATALOG } from '../../prisma/seedCatalog';

const seedPayload = {
  totalValue: '2800.00',
  products: [
    {
      productId: 'a',
      sku: SEED_CATALOG.products.thermos.sku,
      name: SEED_CATALOG.products.thermos.name,
      quantityTotal: 1,
      lots: [
        {
          id: 'lot-a2',
          quantityRemaining: 1,
          unitCost: '1000.00',
          receivedAt: '2025-12-03T00:00:00+03:00',
          value: '1000.00',
        },
      ],
    },
    {
      productId: 'b',
      sku: SEED_CATALOG.products.spatulas.sku,
      name: SEED_CATALOG.products.spatulas.name,
      quantityTotal: 3,
      lots: [
        {
          id: 'lot-b1',
          quantityRemaining: 3,
          unitCost: '600.00',
          receivedAt: '2025-12-04T00:00:00+03:00',
          value: '1800.00',
        },
      ],
    },
  ],
};

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <InventoryPage />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('inventory UI', () => {
  it('A08.6 — остатки SKU-A 1 и SKU-B 3', async () => {
    // @acceptance A08.6
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify(seedPayload),
      }),
    );
    renderPage();
    await waitFor(() =>
      expect(screen.getByTestId(`qty-${SEED_CATALOG.products.thermos.sku}`)).toHaveTextContent('1'),
    );
    expect(screen.getByTestId(`qty-${SEED_CATALOG.products.spatulas.sku}`)).toHaveTextContent('3');
  });

  it('A08.7 — суммарная стоимость 2 800 ₽', async () => {
    // @acceptance A08.7
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify(seedPayload),
      }),
    );
    renderPage();
    await waitFor(() => {
      const el = screen.getByTestId('inventory-total-value');
      expect(el.textContent?.replace(/\s/g, ' ')).toMatch(/2\s?800/);
    });
  });

  it('A08.8 — раскрытие партии показывает дату и себестоимость', () => {
    // @acceptance A08.8
    render(<InventoryTable products={seedPayload.products} />);
    fireEvent.click(screen.getByTestId(`inventory-row-${SEED_CATALOG.products.thermos.sku}`));
    const lots = screen.getByTestId(`lots-${SEED_CATALOG.products.thermos.sku}`);
    expect(lots).toHaveTextContent('2025-12-03');
    expect(lots).toHaveTextContent('1 000');
  });

  it('A08.9 — ошибка API', async () => {
    // @acceptance A08.9
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: async () => JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'fail' } }),
      }),
    );
    renderPage();
    await waitFor(() => expect(screen.getByTestId('inventory-error')).toBeVisible());
  });
});