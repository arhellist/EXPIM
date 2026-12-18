/**
 * @vitest-environment jsdom
 */
import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import IntegrationsPage from '@/app/(app)/integrations/page';
import type { ReactNode } from 'react';

const jobsPayload = {
  jobs: [
    {
      id: 'job-1',
      marketplace: 'OZON' as const,
      jobType: 'MOCK_SYNC',
      status: 'COMPLETED' as const,
      stats: { salesCreated: 1 },
      createdAt: '2025-12-10T10:00:00.000Z',
      finishedAt: '2025-12-10T10:00:05.000Z',
    },
    {
      id: 'job-fail',
      marketplace: 'OZON' as const,
      jobType: 'MOCK_SYNC',
      status: 'FAILED' as const,
      stats: { error: { code: 'MOCK_ADAPTER_ERROR', message: 'broken' } },
      createdAt: '2025-12-10T11:00:00.000Z',
      finishedAt: '2025-12-10T11:00:01.000Z',
    },
  ],
  payloads: [
    {
      id: 'payload-1',
      marketplace: 'OZON' as const,
      status: 'PROCESSED' as const,
      receivedAt: '2025-12-10T10:00:00.000Z',
      processedAt: '2025-12-10T10:00:05.000Z',
      payload: { sales: [{ externalSaleId: 'mock-ozon-sync-001' }] },
    },
  ],
};

function wrapper(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{ui}</QueryClientProvider>;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('integrations UI', () => {
  it('A10.8 — /integrations: кнопки Ozon и WB', async () => {
    // @acceptance A10.8
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify(jobsPayload),
      }),
    );
    render(wrapper(<IntegrationsPage />));
    expect(screen.getByTestId('sync-btn-ozon')).toBeInTheDocument();
    expect(screen.getByTestId('sync-btn-wb')).toBeInTheDocument();
  });

  it('A10.9 — sync Ozon: job в таблице', async () => {
    // @acceptance A10.9
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, text: async () => JSON.stringify({ jobs: [], payloads: [] }) })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => JSON.stringify({ jobId: 'job-new', status: 'COMPLETED' }),
      })
      .mockResolvedValue({
        ok: true,
        text: async () =>
          JSON.stringify({
            ...jobsPayload,
            jobs: [
              {
                id: 'job-new',
                marketplace: 'OZON',
                jobType: 'MOCK_SYNC',
                status: 'COMPLETED',
                stats: {},
                createdAt: '2025-12-18T12:00:00.000Z',
                finishedAt: '2025-12-18T12:00:01.000Z',
              },
            ],
          }),
      });
    vi.stubGlobal('fetch', fetchMock);
    render(wrapper(<IntegrationsPage />));
    await waitFor(() => expect(screen.getByTestId('jobs-table')).toBeInTheDocument());
    fireEvent.click(screen.getByTestId('sync-btn-ozon'));
    await waitFor(() => expect(screen.getByText(/Завершён/)).toBeInTheDocument());
  });

  it('A10.10 — просмотр JSON payload в modal', async () => {
    // @acceptance A10.10
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify(jobsPayload),
      }),
    );
    render(wrapper(<IntegrationsPage />));
    await waitFor(() => screen.getByTestId('view-payload-payload-1'));
    fireEvent.click(screen.getByTestId('view-payload-payload-1'));
    expect(screen.getByTestId('payload-modal')).toHaveTextContent('mock-ozon-sync-001');
  });

  it('A10.11 — FAILED job виден в таблице', async () => {
    // @acceptance A10.11
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify(jobsPayload),
      }),
    );
    render(wrapper(<IntegrationsPage />));
    await waitFor(() => expect(screen.getByText('Ошибка')).toBeInTheDocument());
  });
});