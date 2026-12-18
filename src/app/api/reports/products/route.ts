import { NextResponse } from 'next/server';
import { errorResponse } from '@/lib/api/errors';
import { periodQuerySchema } from '@/lib/validation/reports';
import { getProductReportRows } from '@/infrastructure/queries/reporting';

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
    const rows = await getProductReportRows(parsed.data.from, parsed.data.to, parsed.data.marketplace);
    return NextResponse.json({ rows });
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}