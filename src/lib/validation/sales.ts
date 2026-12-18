import { z } from 'zod';

const moneyField = z.union([z.number(), z.string()]).transform((v, ctx) => {
  const n = typeof v === 'string' ? Number(v) : v;
  if (!Number.isFinite(n) || n <= 0) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'unitPrice must be positive' });
    return z.NEVER;
  }
  return n;
});

export const marketplaceSchema = z.enum(['OZON', 'WB']);

export const saleItemInputSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPrice: moneyField,
});

export const createSaleBodySchema = z.object({
  marketplace: marketplaceSchema,
  soldAt: z.coerce.date(),
  items: z.array(saleItemInputSchema).min(1),
  externalSaleId: z.string().optional(),
  idempotencyKey: z.string().optional(),
});

export type CreateSaleBody = z.infer<typeof createSaleBodySchema>;

export const listSalesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
});