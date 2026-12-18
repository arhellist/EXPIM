import { NextResponse } from 'next/server';
import { errorResponse } from '@/lib/api/errors';
import { periodQuerySchema } from '@/lib/validation/reports';
import { getDashboardPayload } from '@/infrastructure/queries/reporting';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const parsed = periodQuerySchema.safeParse({
      from: url.searchParams.get('from'),
      to: url.searchParams.get('to'),
      marketplace: url.searchParams.get('marketplace') ?? undefined,
    });
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', 'Invalid query', 400, parsed.error.flatten());
    }
    const payload = await getDashboardPayload(parsed.data);
    return NextResponse.json(payload);
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}