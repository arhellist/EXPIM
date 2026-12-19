import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

type AuthDecision = { ok: true } | { ok: false; response: NextResponse };

function unauthorized(message: string): NextResponse {
  return NextResponse.json({ error: { code: 'UNAUTHORIZED', message } }, { status: 401 });
}

/** Политика ADR-0002: X-Internal-Token или bypass в development при SKIP_API_AUTH=true. */
export function evaluateApiAuth(request: NextRequest, env: NodeJS.ProcessEnv = process.env): AuthDecision {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith('/api/')) return { ok: true };
  if (pathname === '/api/health') return { ok: true };

  const skip =
    env.NODE_ENV === 'development' &&
    String(env.SKIP_API_AUTH ?? '').toLowerCase() === 'true';
  if (skip) return { ok: true };

  const expected = env.INTERNAL_API_TOKEN?.trim();
  if (!expected) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: { code: 'AUTH_MISCONFIGURED', message: 'INTERNAL_API_TOKEN is not set' } },
        { status: 500 },
      ),
    };
  }

  const token = request.headers.get('x-internal-token');
  if (!token || token !== expected) {
    return { ok: false, response: unauthorized('Invalid or missing X-Internal-Token') };
  }

  return { ok: true };
}

export function middleware(request: NextRequest) {
  // Явные process.env.* — в Edge иначе объект env пустой (DefinePlugin).
  const decision = evaluateApiAuth(request, {
    NODE_ENV: process.env.NODE_ENV,
    SKIP_API_AUTH: process.env.SKIP_API_AUTH,
    INTERNAL_API_TOKEN: process.env.INTERNAL_API_TOKEN,
  });
  if (!decision.ok) return decision.response;
  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};