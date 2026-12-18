'use client';

import { useQuery } from '@tanstack/react-query';
import { InventoryTable } from '@/components/inventory/InventoryTable';
import { fetchInventory } from '@/lib/api/inventory';
import { formatRub } from '@/lib/format';

export default function InventoryPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['inventory'],
    queryFn: fetchInventory,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-white">Остатки</h1>
        <p className="text-expim-text-secondary">Партии FIFO по данным склада</p>
      </div>

      <div className="rounded-expim border border-expim-border bg-expim-card px-4 py-3">
        <span className="text-sm text-expim-text-secondary">Стоимость остатков</span>
        <div
          className="font-mono text-2xl text-expim-cyan"
          data-testid="inventory-total-value"
        >
          {isLoading ? '…' : isError ? '—' : formatRub(data?.totalValue ?? '0')}
        </div>
      </div>

      {isError ? (
        <div
          className="rounded-expim border border-expim-magenta/40 bg-expim-magenta/10 px-4 py-3 text-sm text-expim-magenta"
          data-testid="inventory-error"
        >
          Не удалось загрузить остатки
          {error instanceof Error ? `: ${error.message}` : ''}
        </div>
      ) : null}

      {isLoading ? (
        <p className="text-expim-text-secondary">Загрузка остатков…</p>
      ) : data ? (
        <InventoryTable products={data.products} />
      ) : null}
    </div>
  );
}