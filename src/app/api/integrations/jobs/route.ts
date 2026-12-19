import { listIntegrationJobs } from '@/infrastructure/marketplace/syncMarketplace';
import { errorResponse } from '@/lib/api/errors';

export const dynamic = 'force-dynamic';

function serializeJob(job: Awaited<ReturnType<typeof listIntegrationJobs>>['jobs'][number]) {
  return {
    id: job.id,
    marketplace: job.marketplace,
    jobType: job.jobType,
    status: job.status,
    stats: job.stats,
    createdAt: job.createdAt.toISOString(),
    finishedAt: job.finishedAt?.toISOString() ?? null,
  };
}

function serializePayload(row: Awaited<ReturnType<typeof listIntegrationJobs>>['payloads'][number]) {
  return {
    id: row.id,
    marketplace: row.marketplace,
    status: row.status,
    receivedAt: row.receivedAt.toISOString(),
    processedAt: row.processedAt?.toISOString() ?? null,
    payload: row.payload,
  };
}

export async function GET() {
  try {
    const { jobs, payloads } = await listIntegrationJobs();
    return Response.json({
      jobs: jobs.map(serializeJob),
      payloads: payloads.map(serializePayload),
    });
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}