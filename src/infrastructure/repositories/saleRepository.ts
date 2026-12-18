import type { Prisma } from '@prisma/client';
import { prisma } from '@/infrastructure/prisma/client';

export type SaleItemDto = {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
};

export type SaleDto = {
  id: string;
  marketplace: string;
  soldAt: string;
  externalSaleId: string | null;
  idempotencyKey: string | null;
  status: string;
  createdAt: string;
  items: SaleItemDto[];
};

function serializeSale(
  sale: {
    id: string;
    marketplace: string;
    soldAt: Date;
    externalSaleId: string | null;
    idempotencyKey: string | null;
    status: string;
    createdAt: Date;
    items: Array<{
      id: string;
      productId: string;
      quantity: number;
      unitPrice: Prisma.Decimal;
    }>;
  },
): SaleDto {
  return {
    id: sale.id,
    marketplace: sale.marketplace,
    soldAt: sale.soldAt.toISOString(),
    externalSaleId: sale.externalSaleId,
    idempotencyKey: sale.idempotencyKey,
    status: sale.status,
    createdAt: sale.createdAt.toISOString(),
    items: sale.items.map((item) => {
      const line = item.unitPrice.mul(item.quantity);
      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toFixed(2),
        lineTotal: line.toFixed(2),
      };
    }),
  };
}

const saleInclude = {
  items: true,
} as const;

/** Список продаж soldAt desc. */
export async function listSales(page: number, pageSize = 20): Promise<SaleDto[]> {
  const skip = (page - 1) * pageSize;
  const rows = await prisma.sale.findMany({
    skip,
    take: pageSize,
    orderBy: { soldAt: 'desc' },
    include: saleInclude,
  });
  return rows.map(serializeSale);
}

export async function findSaleById(id: string): Promise<SaleDto | null> {
  const row = await prisma.sale.findUnique({ where: { id }, include: saleInclude });
  return row ? serializeSale(row) : null;
}