import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import {
  createPurchaseReceipt,
  listPurchaseReceipts,
  PurchaseValidationError,
} from '@/infrastructure/repositories/purchaseRepository';
import { createPurchaseBodySchema, listPurchasesQuerySchema } from '@/lib/validation/purchases';

function errorResponse(code: string, message: string, status: number, details?: unknown) {
  return NextResponse.json({ error: { code, message, ...(details !== undefined ? { details } : {}) } }, { status });
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const parsed = listPurchasesQuerySchema.safeParse({
      page: url.searchParams.get('page') ?? undefined,
    });
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', 'Invalid query', 400, parsed.error.flatten());
    }
    const items = await listPurchaseReceipts(parsed.data.page);
    return NextResponse.json({ items });
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}

export async function POST(request: Request) {
  try {
    const json: unknown = await request.json();
    const parsed = createPurchaseBodySchema.safeParse(json);
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', 'Invalid request body', 400, parsed.error.flatten());
    }
    const receipt = await createPurchaseReceipt(parsed.data);
    return NextResponse.json(receipt, { status: 201 });
  } catch (err) {
    if (err instanceof PurchaseValidationError) {
      return errorResponse(err.code, err.message, err.status, err.details);
    }
    if (err instanceof ZodError) {
      return errorResponse('VALIDATION_ERROR', 'Invalid request body', 400, err.flatten());
    }
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}