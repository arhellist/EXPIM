import { NextResponse } from 'next/server';
import { errorResponse } from '@/lib/api/errors';
import { getInventoryPayload } from '@/infrastructure/queries/reporting';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const payload = await getInventoryPayload();
    return NextResponse.json(payload);
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}