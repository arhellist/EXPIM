import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { listSales } from '@/infrastructure/repositories/saleRepository';
import {
  createSale,
  InsufficientStockBusinessError,
  SaleValidationError,
} from '@/infrastructure/services/createSale';
import { createSaleBodySchema, listSalesQuerySchema } from '@/lib/validation/sales';

function errorResponse(code: string, message: string, status: number, details?: unknown) {
  return NextResponse.json({ error: { code, message, ...(details !== undefined ? { details } : {}) } }, { status });
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const parsed = listSalesQuerySchema.safeParse({
      page: url.searchParams.get('page') ?? undefined,
    });
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', 'Invalid query', 400, parsed.error.flatten());
    }
    const items = await listSales(parsed.data.page);
    return NextResponse.json({ items });
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}

export async function POST(request: Request) {
  try {
    const json: unknown = await request.json();
    const parsed = createSaleBodySchema.safeParse(json);
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', 'Invalid request body', 400, parsed.error.flatten());
    }
    const { sale, status } = await createSale(parsed.data);
    return NextResponse.json(sale, { status });
  } catch (err) {
    if (err instanceof SaleValidationError) {
      return errorResponse(err.code, err.message, err.status, err.details);
    }
    if (err instanceof InsufficientStockBusinessError) {
      return errorResponse(err.code, err.message, err.status, err.details);
    }
    if (err instanceof ZodError) {
      return errorResponse('VALIDATION_ERROR', 'Invalid request body', 400, err.flatten());
    }
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}