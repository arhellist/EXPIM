import { z } from 'zod';

const moneyField = z.union([z.number(), z.string()]).transform((v, ctx) => {
  const n = typeof v === 'string' ? Number(v) : v;
  if (!Number.isFinite(n) || n <= 0) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'unitCost must be positive' });
    return z.NEVER;
  }
  return n;
});

export const purchaseItemInputSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  unitCost: moneyField,
});

export const createPurchaseBodySchema = z.object({
  receivedAt: z.coerce.date(),
  documentNumber: z.string().optional(),
  comment: z.string().optional(),
  items: z.array(purchaseItemInputSchema).min(1),
});

export type CreatePurchaseBody = z.infer<typeof createPurchaseBodySchema>;

export const listPurchasesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
});