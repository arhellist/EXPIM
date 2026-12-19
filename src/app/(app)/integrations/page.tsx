'use client';

import { useQuery } from '@tanstack/react-query';
import { JobsTable, type RawPayloadRow, type SyncJobRow } from '@/components/integrations/JobsTable';
import { SyncCards } from '@/components/integrations/SyncCards';
import { apiFetch } from '@/lib/api/client';

type IntegrationsSnapshot = {
  jobs: SyncJobRow[];
  payloads: RawPayloadRow[];
};

export default function IntegrationsPage() {
  const jobsQ = useQuery({
    queryKey: ['integrations-jobs'],
    queryFn: () => apiFetch<IntegrationsSnapshot>('/api/integrations/jobs'),
    refetchInterval: 15_000,
  });

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl text-white">Интеграции</h1>
      <SyncCards />
      {jobsQ.isError ? (
        <p className="text-sm text-expim-text-secondary">
          Журнал синхронизаций недоступен в этом режиме. Для локальной демо задайте в `.env`:{' '}
          <code className="text-expim-cyan">SKIP_API_AUTH=true</code> и перезапустите{' '}
          <code className="text-expim-cyan">npm run dev</code>. Реальные API маркетплейсов не используются — только
          mock по кнопке ниже.
        </p>
      ) : (
        <JobsTable jobs={jobsQ.data?.jobs ?? []} payloads={jobsQ.data?.payloads ?? []} />
      )}
    </div>
  );
}