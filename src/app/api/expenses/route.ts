import { NextResponse } from 'next/server';
import { listExpenseTableRows } from '@/infrastructure/queries/expenseRows';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const items = await listExpenseTableRows();
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }, { status: 500 });
  }
}