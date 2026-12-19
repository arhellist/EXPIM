import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { evaluateApiAuth } from '@/middleware';

function req(url: string, headers?: Record<string, string>) {
  return new NextRequest(url, { headers });
}

describe('API auth middleware', () => {
  it('health — без токена в production', () => {
    const decision = evaluateApiAuth(req('http://localhost/api/health'), {
      NODE_ENV: 'production',
      INTERNAL_API_TOKEN: 'secret',
      SKIP_API_AUTH: 'false',
    });
    expect(decision.ok).toBe(true);
  });

  it('A11.2 — без токена в prod-like → 401', () => {
    // @acceptance A11.2
    const decision = evaluateApiAuth(req('http://localhost/api/dashboard'), {
      NODE_ENV: 'production',
      INTERNAL_API_TOKEN: 'secret',
      SKIP_API_AUTH: 'false',
    });
    expect(decision.ok).toBe(false);
    if (!decision.ok) {
      expect(decision.response.status).toBe(401);
    }
  });

  it('A11.3 — SKIP_API_AUTH в development → пропуск', () => {
    // @acceptance A11.3
    const decision = evaluateApiAuth(req('http://localhost/api/dashboard'), {
      NODE_ENV: 'development',
      SKIP_API_AUTH: 'true',
      INTERNAL_API_TOKEN: 'secret',
    });
    expect(decision.ok).toBe(true);
  });

  it('A11.7 — неверный токен → 401 envelope', async () => {
    // @acceptance A11.7
    const decision = evaluateApiAuth(
      req('http://localhost/api/dashboard', { 'x-internal-token': 'wrong' }),
      {
        NODE_ENV: 'production',
        INTERNAL_API_TOKEN: 'secret',
        SKIP_API_AUTH: 'false',
      },
    );
    expect(decision.ok).toBe(false);
    if (!decision.ok) {
      expect(decision.response.status).toBe(401);
      const body = (await decision.response.json()) as { error: { code: string; message: string } };
      expect(body.error.code).toBe('UNAUTHORIZED');
      expect(body.error.message).toMatch(/X-Internal-Token/i);
    }
  });
});