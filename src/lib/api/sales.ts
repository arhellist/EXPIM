import { apiFetch } from '@/lib/api/client';

export type SaleDto = {
  id: string;
  marketplace: string;
  soldAt: string;
  externalSaleId: string | null;
  items: Array<{
    id: string;
    productId: string;
    quantity: number;
    unitPrice: string;
    lineTotal: string;
  }>;
};

export async function listSales(): Promise<SaleDto[]> {
  const res = await apiFetch<{ items: SaleDto[] }>('/api/sales');
  return res.items;
}

export type CreateSaleInput = {
  marketplace: 'OZON' | 'WB';
  soldAt: string;
  externalSaleId?: string;
  items: Array<{ productId: string; quantity: number; unitPrice: number }>;
};

export async function createSale(body: CreateSaleInput): Promise<SaleDto> {
  return apiFetch<SaleDto>('/api/sales', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}