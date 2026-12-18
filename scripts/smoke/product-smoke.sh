#!/usr/bin/env bash
# EXPIM product smoke (pre-release contour)
# Labels: A06.1 A10.1 A10.2 — see WitnessDone/OUTPUT/docs/runbooks/product-smoke.md
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "FAIL: DATABASE_URL не задан — product-smoke требует PostgreSQL (migrate + seed)" >&2
  exit 1
fi

export SKIP_API_AUTH="${SKIP_API_AUTH:-true}"
export NODE_ENV="${NODE_ENV:-development}"

if [[ ! -f playwright.config.ts ]]; then
  echo "FAIL: playwright.config.ts не найден" >&2
  exit 1
fi

if ! npx playwright test --list tests/e2e/product-smoke.spec.ts >/dev/null 2>&1; then
  echo "FAIL: Playwright не настроен (npm ci + npx playwright install chromium)" >&2
  exit 1
fi

npx playwright test tests/e2e/product-smoke.spec.ts
echo "OK product-smoke (Playwright)"