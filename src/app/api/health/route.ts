import { NextResponse } from 'next/server';

/** Liveness для smoke/CI — без auth (не раскрывает доменных данных). */
export async function GET() {
  return NextResponse.json({ ok: true });
}