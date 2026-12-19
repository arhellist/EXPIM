import { NextResponse } from 'next/server';
import { errorResponse } from '@/lib/api/errors';
import { getProductsPayload } from '@/infrastructure/queries/reporting';

/** Не кэшировать при build — на проде seed после сборки, иначе ID товаров в ответе устаревают. */
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await getProductsPayload();
    return NextResponse.json({ products });
  } catch {
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500);
  }
}