import { apiFetch } from '@/lib/api/client';

export type OperationType = 'sale' | 'purchase' | 'expense';

export async function fetchOperationDetails(type: OperationType, id: string): Promise<unknown> {
  return apiFetch(`/api/operations/${type}/${id}/details`);
}