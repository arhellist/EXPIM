import { NextResponse } from 'next/server';
import { errorResponse } from '@/lib/api/errors';
import { getProductsPayload } from '@/infrastructure/queries/reporting';

export async function GET() {
  try {
    const products = await getProductsPayload();
    return NextResponse.json({ products });
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}