import { NextResponse } from 'next/server';
import { errorResponse } from '@/lib/api/errors';
import { operationTypeSchema } from '@/lib/validation/reports';
import { getOperationDetails } from '@/infrastructure/queries/reporting';

type RouteCtx = { params: { type: string; id: string } };

export async function GET(_request: Request, context: RouteCtx) {
  try {
    const typeParsed = operationTypeSchema.safeParse(context.params.type);
    if (!typeParsed.success) {
      return errorResponse('VALIDATION_ERROR', 'Invalid operation type', 400);
    }
    const id = context.params.id;
    if (!id) {
      return errorResponse('VALIDATION_ERROR', 'Missing id', 400);
    }
    const details = await getOperationDetails(typeParsed.data, id);
    if (!details) {
      return errorResponse('NOT_FOUND', 'Operation not found', 404);
    }
    return NextResponse.json(details);
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}