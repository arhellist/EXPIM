import { apiFetch } from '@/lib/api/client';

export type DashboardKpi = {
  revenue: string;
  cogs: string;
  expenses: string;
  grossProfit: string;
  netProfit: string;
  marginPercent: string;
  inventoryValue: string;
};

export type DashboardRecentSaleLine = {
  saleId: string;
  saleItemId: string;
  soldAt: string;
  marketplace: 'OZON' | 'WB';
  productName: string;
  quantity: number;
  revenue: string;
  cogs: string;
  expenses: string;
  profit: string;
};

export type DashboardPayload = {
  kpi: DashboardKpi;
  revenueByDay: Array<{ date: string; revenue: string }>;
  profitByDay: Array<{ date: string; profit: string }>;
  topProducts: Array<{ sku: string; name: string; revenue: string }>;
  topProductsByProfit: Array<{ sku: string; name: string; netProfit: string }>;
  expenseStructure: Array<{ type: string; amount: string }>;
  marketplaceBreakdown: Array<{
    marketplace: string;
    revenue: string;
    cogs: string;
    expenses: string;
    netProfit: string;
  }>;
  recentSaleLines: DashboardRecentSaleLine[];
  inventorySummary: {
    totalValue: string;
    productCount: number;
    unitCount: number;
    lines: Array<{ name: string; quantity: number; value: string }>;
  };
};

export async function fetchDashboard(
  from: string,
  to: string,
  marketplace?: 'OZON' | 'WB',
): Promise<DashboardPayload> {
  const q = new URLSearchParams({ from, to });
  if (marketplace) q.set('marketplace', marketplace);
  return apiFetch<DashboardPayload>(`/api/dashboard?${q.toString()}`);
}