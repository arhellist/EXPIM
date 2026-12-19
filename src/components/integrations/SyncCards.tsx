'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api/client';

type CardProps = {
  marketplace: 'ozon' | 'wb';
  title: string;
  logoClass: string;
};

function SyncCard({ marketplace, title, logoClass }: CardProps) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () =>
      apiFetch<{ jobId: string; status: string; error?: { code: string; message: string } }>(
        `/api/integrations/${marketplace}/sync`,
        { method: 'POST' },
      ),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['integrations-jobs'] });
    },
  });

  const toast =
    mutation.isSuccess && mutation.data
      ? mutation.data.status === 'COMPLETED'
        ? 'Синхронизация завершена'
        : mutation.data.error?.message ?? 'Синхронизация завершилась с ошибкой'
      : mutation.isError
        ? 'Не удалось запустить синхронизацию'
        : null;

  return (
    <div
      className="integration-card flex items-center gap-4 rounded-expim-md border border-expim-border bg-expim-card/80 p-5 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-white/20"
      data-testid={`sync-card-${marketplace}`}
    >
      <div
        className={`integration-logo grid h-[52px] w-[52px] shrink-0 place-items-center rounded-[14px] font-mono text-xs font-bold ${logoClass}`}
      >
        {marketplace === 'ozon' ? 'OZ' : 'WB'}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-lg text-white">{title}</div>
        <p className="mt-1 text-sm text-expim-text-secondary">Mock-синхронизация продаж и расходов</p>
        {toast ? <p className="mt-2 text-sm text-expim-cyan">{toast}</p> : null}
        {mutation.data?.error?.code === 'UNAUTHORIZED' ? (
          <p className="mt-1 text-sm text-expim-text-secondary">
            Для sync включите SKIP_API_AUTH=true в .env (локальная демо).
          </p>
        ) : mutation.data?.error ? (
          <p className="mt-1 text-sm text-red-300">{mutation.data.error.message}</p>
        ) : null}
      </div>
      <button
        type="button"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate()}
        className="rounded-full bg-expim-cyan/20 px-4 py-2 text-sm font-semibold text-expim-cyan transition hover:bg-expim-cyan/30 disabled:opacity-50"
        data-testid={`sync-btn-${marketplace}`}
      >
        {mutation.isPending ? 'Синхронизация…' : 'Синхронизировать'}
      </button>
    </div>
  );
}

export function SyncCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <SyncCard marketplace="ozon" title="Ozon" logoClass="bg-expim-cyan/15 text-expim-cyan" />
      <SyncCard marketplace="wb" title="Wildberries" logoClass="bg-expim-magenta/15 text-expim-magenta" />
    </div>
  );
}