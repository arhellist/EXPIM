# Design: playwright-product-smoke

## Обзор

Минимальный Playwright contour поверх существующего Next.js приложения без изменений доменной логики.

## Зависимости

- devDependency `@playwright/test`
- CI: `npx playwright install chromium` (без `--with-deps` на ubuntu-latest обычно достаточно chromium)

## Файлы (PRODUCES)

| Файл | Назначение |
|------|------------|
| `playwright.config.ts` | `testDir: tests/e2e`, `webServer` → `npm run dev`, env `SKIP_API_AUTH=true` |
| `tests/e2e/product-smoke.spec.ts` | Один `test()` серийный сценарий, метки в комментариях A06.1 / A10.1 UI |
| `package.json` | скрипт `test:e2e` |
| `scripts/smoke/product-smoke.sh` | проверка `DATABASE_URL`, вызов playwright; убрать silent skip при явном smoke |
| `WitnessDone/OUTPUT/docs/runbooks/product-smoke.md` | команды и переменные |
| `.github/workflows/ci.yml` | шаг после build: install chromium + `npm run test:e2e` |

## webServer

```text
command: npm run dev
url: http://127.0.0.1:3000/api/health
timeout: 120s
env: SKIP_API_AUTH=true, NODE_ENV=development, DATABASE_URL из окружения
```

Браузерные `fetch` к `/api/*` работают без `X-Internal-Token` только в development + SKIP.

## Обратная совместимость

Vitest и `wave-api-smoke.sh` остаются. Локально без БД: `npm test` как раньше; e2e — opt-in.

## Тесты

Playwright сам является исполнением BDD-сценариев дельты; отдельный Vitest не обязателен.