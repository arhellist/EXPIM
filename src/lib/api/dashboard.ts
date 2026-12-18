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

export type DashboardPayload = {
  kpi: DashboardKpi;
  revenueByDay: Array<{ date: string; revenue: string }>;
  topProducts: Array<{ sku: string; name: string; revenue: string }>;
  expenseStructure: Array<{ type: string; amount: string }>;
  marketplaceBreakdown: Array<{
    marketplace: string;
    revenue: string;
    cogs: string;
    expenses: string;
    netProfit: string;
  }>;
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