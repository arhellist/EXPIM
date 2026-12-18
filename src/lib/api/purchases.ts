import { apiFetch } from '@/lib/api/client';

export type PurchaseReceiptDto = {
  id: string;
  receivedAt: string;
  documentNumber: string | null;
  comment: string | null;
  items: Array<{
    id: string;
    productId: string;
    quantity: number;
    unitCost: string;
    lot: { quantityRemaining: number };
  }>;
};

export async function listPurchases(): Promise<PurchaseReceiptDto[]> {
  const res = await apiFetch<{ items: PurchaseReceiptDto[] }>('/api/purchases');
  return res.items;
}

export type CreatePurchaseInput = {
  receivedAt: string;
  documentNumber?: string;
  items: Array<{ productId: string; quantity: number; unitCost: number }>;
};

export async function createPurchase(body: CreatePurchaseInput): Promise<PurchaseReceiptDto> {
  return apiFetch<PurchaseReceiptDto>('/api/purchases', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}