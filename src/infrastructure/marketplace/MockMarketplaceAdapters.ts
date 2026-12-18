import fs from 'node:fs/promises';
import path from 'node:path';
import type { Marketplace } from '@prisma/client';
import { z } from 'zod';
import type { MarketplaceAdapter, MarketplaceSyncBundle } from '@/infrastructure/marketplace/types';

const expenseTypeSchema = z.enum(['COMMISSION', 'LOGISTICS', 'ADVERTISING', 'OTHER']);

const bundleSchema = z.object({
  sales: z
    .array(
      z.object({
        externalSaleId: z.string().min(1),
        soldAt: z.string().min(1),
        externalProductId: z.string().min(1),
        quantity: z.number().int().positive(),
        unitPrice: z.string().min(1),
      }),
    )
    .default([]),
  returns: z
    .array(
      z.object({
        externalReturnId: z.string().min(1),
        externalSaleId: z.string().min(1),
        externalProductId: z.string().min(1),
        quantity: z.number().int().positive(),
        amount: z.string().min(1),
        returnedAt: z.string().min(1),
      }),
    )
    .default([]),
  expenses: z
    .array(
      z.object({
        externalExpenseId: z.string().min(1),
        externalSaleId: z.string().min(1),
        type: expenseTypeSchema,
        amount: z.string().min(1),
        occurredAt: z.string().min(1),
        externalProductId: z.string().optional(),
      }),
    )
    .default([]),
});

export class MockAdapterError extends Error {
  readonly code = 'MOCK_ADAPTER_ERROR';
  constructor(message: string) {
    super(message);
    this.name = 'MockAdapterError';
  }
}

function mocksRoot(): string {
  return path.join(process.cwd(), 'mocks');
}

/** Имя JSON-файла в каталоге моков (тесты могут переопределить через EXPIM_MOCK_SYNC_FILE). */
function syncFileName(): string {
  const fromEnv = process.env.EXPIM_MOCK_SYNC_FILE?.trim();
  return fromEnv || 'sync.json';
}

async function readBundleForDir(dirName: 'ozon' | 'wb'): Promise<MarketplaceSyncBundle> {
  const filePath = path.join(mocksRoot(), dirName, syncFileName());
  let raw: string;
  try {
    raw = await fs.readFile(filePath, 'utf8');
  } catch {
    throw new MockAdapterError(`Не удалось прочитать mock-файл: ${filePath}`);
  }
  const fileSchema = z
    .string()
    .transform((content, ctx) => {
      try {
        return JSON.parse(content) as unknown;
      } catch {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'invalid json' });
        return z.NEVER;
      }
    })
    .pipe(bundleSchema);
  const parsed = fileSchema.safeParse(raw);
  if (!parsed.success) {
    throw new MockAdapterError(`Схема mock-данных не совпадает: ${filePath}`);
  }
  return parsed.data;
}

export class MockOzonAdapter implements MarketplaceAdapter {
  readonly marketplace: Marketplace = 'OZON';

  fetchBundle(): Promise<MarketplaceSyncBundle> {
    return readBundleForDir('ozon');
  }
}

export class MockWBAdapter implements MarketplaceAdapter {
  readonly marketplace: Marketplace = 'WB';

  fetchBundle(): Promise<MarketplaceSyncBundle> {
    return readBundleForDir('wb');
  }
}

export function adapterForMarketplace(marketplace: Marketplace): MarketplaceAdapter {
  if (marketplace === 'OZON') return new MockOzonAdapter();
  if (marketplace === 'WB') return new MockWBAdapter();
  throw new MockAdapterError(`Адаптер не поддерживается: ${marketplace}`);
}