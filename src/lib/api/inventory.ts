import { apiFetch } from '@/lib/api/client';

export type InventoryLotDto = {
  id: string;
  quantityRemaining: number;
  unitCost: string;
  receivedAt: string;
  value: string;
};

export type InventoryProductDto = {
  productId: string;
  sku: string;
  name: string;
  quantityTotal: number;
  lots: InventoryLotDto[];
};

export type InventoryPayload = {
  totalValue: string;
  products: InventoryProductDto[];
};

export async function fetchInventory(): Promise<InventoryPayload> {
  return apiFetch<InventoryPayload>('/api/inventory');
}