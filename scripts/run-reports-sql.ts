import fs from 'node:fs/promises';
import path from 'node:path';
import type { Prisma } from '@prisma/client';
import { prisma } from '../src/infrastructure/prisma/client';

export type SqlProductRow = {
  sku: string;
  name: string;
  revenue: string;
  cogs: string;
  expenses: string;
  net_profit: string;
  margin_percent: string;
};

export type SqlMarketplaceRow = {
  marketplace: string;
  revenue: string;
  cogs: string;
  expenses: string;
  net_profit: string;
  margin_percent: string;
};

export type ReportsSqlResult = {
  products: SqlProductRow[];
  marketplaces: SqlMarketplaceRow[];
};

const MARKERS = {
  products: '-- EXPIM:PRODUCT_REPORT',
  marketplaces: '-- EXPIM:MARKETPLACE_REPORT',
} as const;

/** Подстановка :from/:to и выполнение блоков из queries/reports.sql через Prisma. */
export async function runReportsSql(from: string, to: string): Promise<ReportsSqlResult> {
  const filePath = path.join(process.cwd(), 'queries/reports.sql');
  const raw = await fs.readFile(filePath, 'utf8');
  const productsSql = extractBlock(raw, MARKERS.products, MARKERS.marketplaces)
    .replaceAll(':from', `'${from}'`)
    .replaceAll(':to', `'${to}'`);
  const marketplacesSql = extractBlock(raw, MARKERS.marketplaces, null)
    .replaceAll(':from', `'${from}'`)
    .replaceAll(':to', `'${to}'`);

  const products = await prisma.$queryRawUnsafe<SqlProductRow[]>(productsSql);
  const marketplaces = await prisma.$queryRawUnsafe<SqlMarketplaceRow[]>(marketplacesSql);

  return {
    products: products.map(normalizeMoneyRow),
    marketplaces: marketplaces.map(normalizeMoneyRow),
  };
}

function extractBlock(text: string, startMarker: string, endMarker: string | null): string {
  const start = text.indexOf(startMarker);
  if (start < 0) throw new Error(`Маркер не найден: ${startMarker}`);
  const from = start + startMarker.length;
  const end = endMarker ? text.indexOf(endMarker, from) : text.length;
  if (end < 0) throw new Error(`Конец блока не найден для ${startMarker}`);
  return text.slice(from, end).trim();
}

function normalizeMoneyRow<T extends Record<string, unknown>>(row: T): T {
  const out = { ...row };
  for (const key of Object.keys(out)) {
    const v = out[key];
    if (v !== null && typeof v === 'object' && 'toFixed' in (v as object)) {
      (out as Record<string, unknown>)[key] = (v as Prisma.Decimal).toFixed(2);
    }
  }
  return out;
}

async function main(): Promise<void> {
  const from = process.argv[2] ?? '2025-12-01';
  const to = process.argv[3] ?? '2025-12-07';
  const result = await runReportsSql(from, to);
  console.log(JSON.stringify(result, null, 2));
}

import { fileURLToPath } from 'node:url';

const isMain = process.argv[1] === fileURLToPath(import.meta.url);

if (isMain) {
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}