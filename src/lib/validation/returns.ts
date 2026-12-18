import { z } from 'zod';

export const createReturnBodySchema = z.object({
  saleItemId: z.string().min(1),
  quantity: z.number().int().positive(),
  amount: z.number().positive(),
  returnedAt: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  idempotencyKey: z.string().min(1).optional(),
});

export type CreateReturnBody = z.infer<typeof createReturnBodySchema>;