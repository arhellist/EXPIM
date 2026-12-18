import { NextResponse } from 'next/server';
import { errorResponse } from '@/lib/api/errors';
import { periodQueryNoMarketplaceSchema } from '@/lib/validation/reports';
import { getMarketplaceReportRows } from '@/infrastructure/queries/reporting';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const parsed = periodQueryNoMarketplaceSchema.safeParse({
      from: url.searchParams.get('from'),
      to: url.searchParams.get('to'),
    });
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', 'Invalid query', 400, parsed.error.flatten());
    }
    const rows = await getMarketplaceReportRows(parsed.data.from, parsed.data.to);
    return NextResponse.json({ rows });
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}