'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { apiFetch } from '@/lib/api/client';

type ReturnRow = {
  id: string;
  saleItemId: string;
  quantity: number;
  amount: string;
  returnedAt: string;
  sku: string;
  productName: string;
  marketplace: string;
};

export default function ReturnsPage() {
  const client = useQueryClient();
  const listQ = useQuery({
    queryKey: ['returns'],
    queryFn: () => apiFetch<{ items: ReturnRow[] }>('/api/returns'),
  });

  const [saleItemId, setSaleItemId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [amount, setAmount] = useState('');
  const [returnedAt, setReturnedAt] = useState('2025-12-07');

  const mutation = useMutation({
    mutationFn: () =>
      apiFetch<ReturnRow>('/api/returns', {
        method: 'POST',
        body: JSON.stringify({
          saleItemId,
          quantity: Number(quantity),
          amount: Number(amount),
          returnedAt,
        }),
      }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['returns'] });
      void client.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl text-white">Возвраты</h1>
      <p className="text-sm text-expim-text-secondary">
        Возврат уменьшает выручку и COGS в периоде даты возврата и восстанавливает остаток по FIFO.
      </p>

      <form
        className="grid gap-3 rounded-expim border border-expim-border bg-expim-card/60 p-4 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
      >
        <label className="text-sm">
          <span className="text-expim-text-secondary">saleItemId</span>
          <input
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-expim-bg1 px-3 py-2 text-white"
            value={saleItemId}
            onChange={(e) => setSaleItemId(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-expim-text-secondary">Дата (YYYY-MM-DD)</span>
          <input
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-expim-bg1 px-3 py-2 text-white"
            value={returnedAt}
            onChange={(e) => setReturnedAt(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-expim-text-secondary">Кол-во</span>
          <input
            type="number"
            min={1}
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-expim-bg1 px-3 py-2 text-white"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          <span className="text-expim-text-secondary">Сумма возврата ₽</span>
          <input
            type="number"
            step="0.01"
            min={0}
            className="mt-1 w-full rounded-expim-sm border border-expim-border bg-expim-bg1 px-3 py-2 text-white"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-full bg-expim-cyan/20 px-4 py-2 text-sm font-semibold text-expim-cyan md:col-span-2"
          data-testid="return-submit"
        >
          {mutation.isPending ? 'Сохранение…' : 'Оформить возврат'}
        </button>
        {mutation.isError ? (
          <p className="text-sm text-red-300 md:col-span-2">Не удалось создать возврат</p>
        ) : null}
      </form>

      {listQ.isLoading ? <p className="text-expim-text-secondary">Загрузка…</p> : null}
      <div className="overflow-x-auto rounded-expim border border-expim-border">
        <table className="w-full text-sm">
          <thead className="bg-expim-bg1 text-expim-text-secondary">
            <tr>
              <th className="px-4 py-2 text-left">Дата</th>
              <th className="px-4 py-2 text-left">Товар</th>
              <th className="px-4 py-2 text-left">МП</th>
              <th className="px-4 py-2 text-right">Кол-во</th>
              <th className="px-4 py-2 text-right">Сумма</th>
            </tr>
          </thead>
          <tbody>
            {(listQ.data?.items ?? []).map((r) => (
              <tr key={r.id} className="border-t border-expim-border/60" data-testid="return-row">
                <td className="px-4 py-2">{r.returnedAt.slice(0, 10)}</td>
                <td className="px-4 py-2">{r.sku}</td>
                <td className="px-4 py-2">{r.marketplace}</td>
                <td className="px-4 py-2 text-right font-mono">{r.quantity}</td>
                <td className="px-4 py-2 text-right font-mono">{r.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}