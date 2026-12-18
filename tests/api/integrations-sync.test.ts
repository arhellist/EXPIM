import { execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { POST as postSync } from '@/app/api/integrations/[marketplace]/sync/route';
import { GET as getJobs } from '@/app/api/integrations/jobs/route';
import { prisma } from '@/infrastructure/prisma/client';
import { recalculateAllProductsFromEpoch } from '@/infrastructure/recalc/recalculateProductFromDate';

const root = path.resolve(__dirname, '../..');
const ozonMockPath = path.join(root, 'mocks/ozon/sync.json');
let ozonMockBackup: string;

beforeAll(async () => {
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = 'postgresql://expim:expim@localhost:5433/expim?schema=public';
  }
  execSync('npx prisma migrate deploy', { cwd: root, stdio: 'inherit' });
  execSync('npm run seed', { cwd: root, stdio: 'inherit' });
  await recalculateAllProductsFromEpoch();
  ozonMockBackup = await fs.readFile(ozonMockPath, 'utf8');
});

afterAll(async () => {
  await fs.writeFile(ozonMockPath, ozonMockBackup);
  delete process.env.EXPIM_MOCK_SYNC_FILE;
  await prisma.$disconnect();
});

function syncMarketplace(marketplace: string) {
  return postSync(new Request(`http://localhost/api/integrations/${marketplace}/sync`, { method: 'POST' }), {
    params: { marketplace },
  });
}

function listJobs() {
  return getJobs();
}

describe('/api/integrations sync', () => {
  it('A10.1 — POST sync ozon: job COMPLETED, raw saved', async () => {
    // @acceptance A10.1
    const res = await syncMarketplace('ozon');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; payloadId: string };
    expect(body.status).toBe('COMPLETED');
    const raw = await prisma.marketplaceRawPayload.findUnique({ where: { id: body.payloadId } });
    expect(raw).not.toBeNull();
    expect(raw?.status).toBe('PROCESSED');
  });

  it('A10.2 — повтор sync: sale count unchanged', async () => {
    // @acceptance A10.2
    const before = await prisma.sale.count({ where: { externalSaleId: 'mock-ozon-sync-001' } });
    expect(before).toBe(1);
    const res = await syncMarketplace('ozon');
    expect(res.status).toBe(200);
    const after = await prisma.sale.count({ where: { externalSaleId: 'mock-ozon-sync-001' } });
    expect(after).toBe(before);
  });

  it('A10.3 — POST sync wb: expenses/sales upserted', async () => {
    // @acceptance A10.3
    const res = await syncMarketplace('wb');
    expect(res.status).toBe(200);
    const sale = await prisma.sale.findFirst({ where: { externalSaleId: 'mock-wb-sync-001' } });
    expect(sale).not.toBeNull();
    const expense = await prisma.expense.findFirst({ where: { description: 'ext:mock-wb-exp-log-001' } });
    expect(expense).not.toBeNull();
  });

  it('A10.4 — invalid marketplace → 400', async () => {
    // @acceptance A10.4
    const res = await syncMarketplace('amazon');
    expect(res.status).toBe(400);
  });

  it('A10.5 — GET jobs contains last job', async () => {
    // @acceptance A10.5
    const syncRes = await syncMarketplace('ozon');
    const synced = (await syncRes.json()) as { jobId: string };
    const res = await listJobs();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { jobs: Array<{ id: string }> };
    expect(data.jobs.some((j) => j.id === synced.jobId)).toBe(true);
  });

  it('A10.6 — broken mock: job FAILED, без новых продаж', async () => {
    // @acceptance A10.6
    const salesBefore = await prisma.sale.count();
    process.env.EXPIM_MOCK_SYNC_FILE = 'broken.json';
    const res = await syncMarketplace('ozon');
    delete process.env.EXPIM_MOCK_SYNC_FILE;
    expect(res.status).toBe(502);
    const body = (await res.json()) as { status: string };
    expect(body.status).toBe('FAILED');
    const salesAfter = await prisma.sale.count();
    expect(salesAfter).toBe(salesBefore);
  });

  it('A10.7 — новый external id: sale + fifo', async () => {
    // @acceptance A10.7
    await fs.writeFile(
      ozonMockPath,
      JSON.stringify({
        sales: [
          {
            externalSaleId: 'mock-ozon-sync-002',
            soldAt: '2025-12-12T00:00:00+03:00',
            externalProductId: 'OZON-B-001',
            quantity: 1,
            unitPrice: '1250.00',
          },
        ],
        returns: [],
        expenses: [],
      }),
    );
    const res = await syncMarketplace('ozon');
    expect(res.status).toBe(200);
    const sale = await prisma.sale.findFirst({
      where: { externalSaleId: 'mock-ozon-sync-002' },
      include: { items: true },
    });
    expect(sale).not.toBeNull();
    const fifo = await prisma.fifoConsumption.count({
      where: { saleItemId: sale?.items[0]?.id },
    });
    expect(fifo).toBeGreaterThan(0);
    await fs.writeFile(ozonMockPath, ozonMockBackup);
  });
});