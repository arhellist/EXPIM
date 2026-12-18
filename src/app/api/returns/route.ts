import { NextResponse } from 'next/server';
import { errorResponse } from '@/lib/api/errors';
import { createReturnBodySchema } from '@/lib/validation/returns';
import { createReturn, ReturnConflictError, ReturnValidationError } from '@/infrastructure/services/createReturn';
import { prisma } from '@/infrastructure/prisma/client';

export async function GET() {
  const rows = await prisma.return.findMany({
    orderBy: { returnedAt: 'desc' },
    take: 100,
    include: {
      saleItem: {
        include: { product: { select: { sku: true, name: true } }, sale: { select: { marketplace: true } } },
      },
    },
  });
  return NextResponse.json({
    items: rows.map((r) => ({
      id: r.id,
      saleItemId: r.saleItemId,
      quantity: r.quantity,
      amount: r.amount.toString(),
      returnedAt: r.returnedAt.toISOString(),
      sku: r.saleItem.product.sku,
      productName: r.saleItem.product.name,
      marketplace: r.saleItem.sale.marketplace,
    })),
  });
}

export async function POST(request: Request) {
  try {
    const json = (await request.json()) as unknown;
    const parsed = createReturnBodySchema.safeParse(json);
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', 'Invalid body', 400, parsed.error.flatten());
    }
    const returnedAt =
      parsed.data.returnedAt.length === 10
        ? new Date(`${parsed.data.returnedAt}T12:00:00+03:00`)
        : new Date(parsed.data.returnedAt);
    const { item, status } = await createReturn({
      saleItemId: parsed.data.saleItemId,
      quantity: parsed.data.quantity,
      amount: parsed.data.amount,
      returnedAt,
      idempotencyKey: parsed.data.idempotencyKey,
    });
    return NextResponse.json(item, { status });
  } catch (e) {
    if (e instanceof ReturnValidationError) {
      return errorResponse(e.code, e.message, e.status, e.details);
    }
    if (e instanceof ReturnConflictError) {
      return errorResponse(e.code, e.message, e.status, e.details);
    }
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}