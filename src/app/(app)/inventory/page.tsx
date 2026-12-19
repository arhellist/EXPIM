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
      <div className="kpi cyan" data-testid="inventory-total-kpi">
        <div className="kpi-label">Стоимость остатков</div>
        <div className="kpi-value" data-testid="inventory-total-value">
          {isLoading ? (
            '…'
          ) : isError ? (
            '—'
          ) : (
            <>
              {formatRub(data?.totalValue ?? '0').replace(/\s?₽/, '')}
              <span className="unit">₽</span>
            </>
          )}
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
        <>
          <p className="mb-3 text-sm text-expim-text-secondary">
            Остаток по FIFO-партиям: раскройте строку товара — видны закупочные лоты и себестоимость единицы.
          </p>
          <InventoryTable products={data.products} />
        </>
      ) : null}
    </div>
  );
}