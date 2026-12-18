import { apiFetch } from '@/lib/api/client';

export type ProductDto = {
  id: string;
  sku: string;
  name: string;
};

export async function listProducts(): Promise<ProductDto[]> {
  const res = await apiFetch<{ products: Array<ProductDto> }>('/api/products');
  return res.products;
}