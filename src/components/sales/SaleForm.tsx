'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { useFilters } from '@/components/layout/FiltersProvider';
import { DateInput } from '@/components/shared/DateInput';
import { ApiError } from '@/lib/api/client';
import { invalidateAppQueries } from '@/lib/invalidateAppQueries';
import type { ProductDto } from '@/lib/api/products';
import { createSale } from '@/lib/api/sales';
import { periodIncludingDay } from '@/lib/period';

const schema = z.object({
  marketplace: z.enum(['OZON', 'WB']),
  soldAt: z.string().min(1),
  productId: z.string().min(1),
  quantity: z.coerce.number().int().positive(),
  unitPrice: z.coerce.number().positive(),
});

export type SaleFormProps = {
  products: ProductDto[];
};

export function SaleForm({ products }: SaleFormProps) {
  const qc = useQueryClient();
  const { periodFrom, periodTo, setPeriod } = useFilters();
  const [marketplace, setMarketplace] = useState<'OZON' | 'WB'>('OZON');
  const [soldAt, setSoldAt] = useState(periodTo);

  useEffect(() => {
    setSoldAt(periodTo);
  }, [periodTo]);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('1500');
  const [stockError, setStockError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: createSale,
    onSuccess: async (sale) => {
      const day = sale.soldAt.slice(0, 10);
      const next = periodIncludingDay(periodFrom, periodTo, day);
      if (next.from !== periodFrom || next.to !== periodTo) {
        setPeriod(next.from, next.to);
      }
      await invalidateAppQueries(qc);
      setStockError(null);
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError && err.code === 'INSUFFICIENT_STOCK') {
        const d = err.details as { sku?: string } | undefined;
        setStockError(`Недостаточно остатка${d?.sku ? ` (${d.sku})` : ''}: продажа отклонена (409).`);
        return;
      }
      if (err instanceof ApiError) {
        setStockError(`${err.code}: ${err.message}`);
        return;
      }
      setStockError('Не удалось создать продажу');
    },
  });

  const parsed = schema.safeParse({
    marketplace,
    soldAt,
    productId,
    quantity,
    unitPrice,
  });

  const submit = () => {
    setStockError(null);
    if (!parsed.success) return;
    mutation.mutate({
      marketplace: parsed.data.marketplace,
      soldAt: `${parsed.data.soldAt}T00:00:00+03:00`,
      items: [
        {
          productId: parsed.data.productId,
          quantity: parsed.data.quantity,
          unitPrice: parsed.data.unitPrice,
        },
      ],
    });
  };

  const revenuePreview =
    parsed.success && parsed.data
      ? (parsed.data.unitPrice * parsed.data.quantity).toFixed(2)
      : '—';

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <span className="dot-accent" />
          Новая продажа
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-expim-text-secondary">
          Маркетплейс
          <select
            value={marketplace}
            onChange={(e) => setMarketplace(e.target.value as 'OZON' | 'WB')}
            className="select-expim"
          >
            <option value="OZON">Ozon</option>
            <option value="WB">WB</option>
          </select>
        </label>
        <label className="text-sm text-expim-text-secondary">
          Дата продажи
          <DateInput
            value={soldAt}
            onChange={(e) => setSoldAt(e.target.value)}
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-black/30 px-2 py-2"
          />
        </label>
        <label className="text-sm text-expim-text-secondary md:col-span-2">
          Товар
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="select-expim"
          >
            <option value="">—</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.sku} — {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-expim-text-secondary">
          Количество
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            data-testid="sale-qty"
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-black/30 px-2 py-2 font-mono"
          />
        </label>
        <label className="text-sm text-expim-text-secondary">
          Цена за ед., ₽
          <input
            type="number"
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-black/30 px-2 py-2 font-mono"
          />
        </label>
        <div className="text-sm text-expim-text-secondary md:col-span-2">
          Выручка строки (preview):{' '}
          <span className="font-mono text-expim-cyan">{revenuePreview} ₽</span>
        </div>
      </div>
      {stockError ? (
        <p className="mt-2 text-sm text-expim-magenta" data-testid="sale-stock-error">
          {stockError}
        </p>
      ) : null}
      <button
        type="button"
        className="pill pill-active mt-4"
        disabled={!parsed.success || mutation.isPending}
        data-testid="sale-submit"
        onClick={submit}
      >
        {mutation.isPending ? 'Сохранение…' : 'Создать продажу'}
      </button>
    </div>
  );
}