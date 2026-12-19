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
  const all: SaleDto[] = [];
  for (let page = 1; page <= 200; page++) {
    const res = await apiFetch<{ items: SaleDto[] }>(`/api/sales?page=${page}`);
    all.push(...res.items);
    if (res.items.length < 20) break;
  }
  return all;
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