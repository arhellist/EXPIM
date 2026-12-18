import { apiFetch } from '@/lib/api/client';

export type ProductReportRow = {
  productId: string;
  sku: string;
  name: string;
  revenue: string;
  cogs: string;
  expenses: string;
  netProfit: string;
};

export type MarketplaceReportRow = {
  marketplace: string;
  revenue: string;
  cogs: string;
  expenses: string;
  netProfit: string;
};

export async function fetchProductReport(
  from: string,
  to: string,
  marketplace?: 'OZON' | 'WB',
): Promise<ProductReportRow[]> {
  const q = new URLSearchParams({ from, to });
  if (marketplace) q.set('marketplace', marketplace);
  const res = await apiFetch<{ rows: ProductReportRow[] }>(`/api/reports/products?${q.toString()}`);
  return res.rows;
}

export async function fetchMarketplaceReport(from: string, to: string): Promise<MarketplaceReportRow[]> {
  const q = new URLSearchParams({ from, to });
  const res = await apiFetch<{ rows: MarketplaceReportRow[] }>(`/api/reports/marketplaces?${q.toString()}`);
  return res.rows;
}