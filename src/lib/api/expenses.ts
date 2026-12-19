import { apiFetch } from '@/lib/api/client';

export type ExpenseRowDto = {
  marketplace: string;
  productName: string;
  commission: string;
  logistics: string;
  advertising: string;
};

export async function listExpenses(): Promise<ExpenseRowDto[]> {
  const res = await apiFetch<{ items: ExpenseRowDto[] }>('/api/expenses');
  return res.items;
}