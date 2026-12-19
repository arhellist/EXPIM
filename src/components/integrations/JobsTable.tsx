'use client';

import { useState } from 'react';
import { TablePagination } from '@/components/shared/TablePagination';
import { useTablePage } from '@/hooks/useTablePage';
export type SyncJobRow = {
  id: string;
  marketplace: 'OZON' | 'WB';
  jobType: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  stats: unknown;
  createdAt: string;
  finishedAt: string | null;
};

export type RawPayloadRow = {
  id: string;
  marketplace: 'OZON' | 'WB';
  status: 'RECEIVED' | 'PROCESSED' | 'FAILED';
  receivedAt: string;
  processedAt: string | null;
  payload: unknown;
};

const jobStatusLabel: Record<SyncJobRow['status'], string> = {
  PENDING: 'Ожидает',
  RUNNING: 'Выполняется',
  COMPLETED: 'Завершён',
  FAILED: 'Ошибка',
};

const payloadStatusLabel: Record<RawPayloadRow['status'], string> = {
  RECEIVED: 'Получен',
  PROCESSED: 'Обработан',
  FAILED: 'Ошибка',
};

function statsSummary(stats: unknown): string {
  if (!stats || typeof stats !== 'object') return '—';
  const s = stats as Record<string, unknown>;
  const parts: string[] = [];
  if (typeof s.salesCreated === 'number') parts.push(`продаж +${s.salesCreated}`);
  if (typeof s.salesSkipped === 'number') parts.push(`пропущено ${s.salesSkipped}`);
  if (typeof s.expensesCreated === 'number') parts.push(`расходов +${s.expensesCreated}`);
  return parts.length ? parts.join(', ') : '—';
}

type JobsTableProps = {
  jobs: SyncJobRow[];
  payloads: RawPayloadRow[];
};

export function JobsTable({ jobs, payloads }: JobsTableProps) {
  const [modalPayload, setModalPayload] = useState<RawPayloadRow | null>(null);
  const jobsPage = useTablePage(jobs, undefined, jobs.length);
  const payloadsPage = useTablePage(payloads, undefined, payloads.length);

  return (
  <div className="space-y-8">
      <section>
        <h2 className="mb-3 font-display text-lg text-white">Журнал синхронизаций</h2>
        <div className="overflow-x-auto rounded-expim-md border border-expim-border" data-testid="jobs-table">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-white/5 text-expim-text-secondary">
              <tr>
                <th className="px-3 py-2 font-medium">ID</th>
                <th className="px-3 py-2 font-medium">МП</th>
                <th className="px-3 py-2 font-medium">Статус</th>
                <th className="px-3 py-2 font-medium">Начало</th>
                <th className="px-3 py-2 font-medium">Конец</th>
                <th className="px-3 py-2 font-medium">Статистика</th>
              </tr>
            </thead>
            <tbody>
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-expim-text-secondary">
                    Нет заданий
                  </td>
                </tr>
              ) : (
                jobsPage.slice.map((job) => (
                  <tr key={job.id} className="border-t border-expim-border/60" data-testid="job-row">
                    <td className="px-3 py-2 font-mono text-xs text-expim-text-secondary">{job.id.slice(0, 8)}…</td>
                    <td className="px-3 py-2">{job.marketplace}</td>
                    <td
                      className={`px-3 py-2 ${
                        job.status === 'FAILED' ? 'text-red-300' : job.status === 'COMPLETED' ? 'text-expim-lime' : ''
                      }`}
                    >
                      {jobStatusLabel[job.status]}
                    </td>
                    <td className="px-3 py-2">{new Date(job.createdAt).toLocaleString('ru-RU')}</td>
                    <td className="px-3 py-2">
                      {job.finishedAt ? new Date(job.finishedAt).toLocaleString('ru-RU') : '—'}
                    </td>
                    <td className="px-3 py-2">{statsSummary(job.stats)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={jobsPage.page}
          totalPages={jobsPage.totalPages}
          totalItems={jobsPage.totalItems}
          pageSize={jobsPage.pageSize}
          onPageChange={jobsPage.setPage}
        />
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg text-white">Raw payload</h2>
        <div className="overflow-x-auto rounded-expim-md border border-expim-border" data-testid="payloads-table">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-white/5 text-expim-text-secondary">
              <tr>
                <th className="px-3 py-2 font-medium">ID</th>
                <th className="px-3 py-2 font-medium">МП</th>
                <th className="px-3 py-2 font-medium">Статус</th>
                <th className="px-3 py-2 font-medium">Получен</th>
                <th className="px-3 py-2 font-medium">Действия</th>
              </tr>
            </thead>
            <tbody>
              {payloads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-expim-text-secondary">
                    Нет записей
                  </td>
                </tr>
              ) : (
                payloadsPage.slice.map((row) => (
                  <tr key={row.id} className="border-t border-expim-border/60">
                    <td className="px-3 py-2 font-mono text-xs">{row.id.slice(0, 8)}…</td>
                    <td className="px-3 py-2">{row.marketplace}</td>
                    <td className="px-3 py-2">{payloadStatusLabel[row.status]}</td>
                    <td className="px-3 py-2">{new Date(row.receivedAt).toLocaleString('ru-RU')}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        className="text-expim-cyan hover:underline"
                        data-testid={`view-payload-${row.id}`}
                        onClick={() => setModalPayload(row)}
                      >
                        Просмотр JSON
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={payloadsPage.page}
          totalPages={payloadsPage.totalPages}
          totalItems={payloadsPage.totalItems}
          pageSize={payloadsPage.pageSize}
          onPageChange={payloadsPage.setPage}
        />
      </section>

      {modalPayload ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal
          data-testid="payload-modal"
        >
          <div className="max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-expim-md border border-expim-border bg-expim-bg-1">
            <div className="flex items-center justify-between border-b border-expim-border px-4 py-3">
              <h3 className="font-display text-white">JSON payload</h3>
              <button
                type="button"
                className="text-expim-text-secondary hover:text-white"
                onClick={() => setModalPayload(null)}
              >
                Закрыть
              </button>
            </div>
            <pre className="max-h-[60vh] overflow-auto p-4 font-mono text-xs text-expim-text-secondary">
              {JSON.stringify(modalPayload.payload, null, 2)}
            </pre>
          </div>
        </div>
      ) : null}
    </div>
  );
}