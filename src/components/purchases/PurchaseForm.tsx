'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { useFilters } from '@/components/layout/FiltersProvider';
import { DateInput } from '@/components/shared/DateInput';
import type { ProductDto } from '@/lib/api/products';
import { createPurchase } from '@/lib/api/purchases';
import { ApiError } from '@/lib/api/client';
import { invalidateAppQueries } from '@/lib/invalidateAppQueries';
import { periodIncludingDay } from '@/lib/period';

const schema = z.object({
  receivedAt: z.string().min(1, 'Укажите дату'),
  documentNumber: z.string().optional(),
  productId: z.string().min(1, 'Выберите товар'),
  quantity: z.coerce.number().int().positive('Количество должно быть > 0'),
  unitCost: z.coerce.number().positive('Себестоимость > 0'),
});

export type PurchaseFormProps = {
  products: ProductDto[];
  onSuccess?: () => void;
};

export function PurchaseForm({ products, onSuccess }: PurchaseFormProps) {
  const qc = useQueryClient();
  const { periodFrom, periodTo, setPeriod } = useFilters();
  const [receivedAt, setReceivedAt] = useState(periodTo);

  useEffect(() => {
    setReceivedAt(periodTo);
  }, [periodTo]);
  const [documentNumber, setDocumentNumber] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitCost, setUnitCost] = useState('500');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: createPurchase,
    onSuccess: async (receipt) => {
      const day = receipt.receivedAt.slice(0, 10);
      const next = periodIncludingDay(periodFrom, periodTo, day);
      if (next.from !== periodFrom || next.to !== periodTo) {
        setPeriod(next.from, next.to);
      }
      await invalidateAppQueries(qc);
      setApiError(null);
      onSuccess?.();
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError) {
        setApiError(`${err.code}: ${err.message}`);
      } else {
        setApiError('Не удалось сохранить поступление');
      }
    },
  });

  const parsed = schema.safeParse({
    receivedAt,
    documentNumber: documentNumber || undefined,
    productId,
    quantity,
    unitCost,
  });

  const submit = () => {
    setFieldError(null);
    setApiError(null);
    if (!parsed.success) {
      setFieldError(parsed.error.errors[0]?.message ?? 'Проверьте форму');
      return;
    }
    const receivedAtIso = `${parsed.data.receivedAt}T00:00:00+03:00`;
    mutation.mutate({
      receivedAt: receivedAtIso,
      documentNumber: parsed.data.documentNumber,
      items: [
        {
          productId: parsed.data.productId,
          quantity: parsed.data.quantity,
          unitCost: parsed.data.unitCost,
        },
      ],
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <span className="dot-accent" />
          Новое поступление
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-expim-text-secondary">
          Дата поступления
          <DateInput
            value={receivedAt}
            onChange={(e) => setReceivedAt(e.target.value)}
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-black/30 px-2 py-2"
          />
        </label>
        <label className="text-sm text-expim-text-secondary">
          № документа
          <input
            value={documentNumber}
            onChange={(e) => setDocumentNumber(e.target.value)}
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
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            data-testid="purchase-qty"
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-black/30 px-2 py-2 font-mono"
          />
        </label>
        <label className="text-sm text-expim-text-secondary">
          Себестоимость, ₽
          <input
            type="number"
            min={0}
            step="0.01"
            value={unitCost}
            onChange={(e) => setUnitCost(e.target.value)}
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-black/30 px-2 py-2 font-mono"
          />
        </label>
      </div>
      {fieldError ? (
        <p className="mt-2 text-sm text-expim-magenta" data-testid="purchase-field-error">
          {fieldError}
        </p>
      ) : null}
      {apiError ? <p className="mt-2 text-sm text-expim-magenta">{apiError}</p> : null}
      <button
        type="button"
        className="pill pill-active mt-4"
        disabled={!parsed.success || mutation.isPending}
        data-testid="purchase-submit"
        onClick={submit}
      >
        {mutation.isPending ? 'Сохранение…' : 'Создать поступление'}
      </button>
    </div>
  );
}