import { z } from 'zod';
import { marketplaceSchema } from '@/lib/validation/sales';

const dateYmd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD');

export const periodQuerySchema = z
  .object({
    from: dateYmd,
    to: dateYmd,
    marketplace: marketplaceSchema.optional(),
  })
  .refine((q) => q.from <= q.to, { message: 'from must be <= to', path: ['from'] });

export type PeriodQuery = z.infer<typeof periodQuerySchema>;

export const periodQueryNoMarketplaceSchema = z
  .object({
    from: dateYmd,
    to: dateYmd,
  })
  .refine((q) => q.from <= q.to, { message: 'from must be <= to', path: ['from'] });

export const operationTypeSchema = z.enum(['sale', 'purchase', 'expense']);