# EXPIM

Управленческая аналитика для маркетплейсов: FIFO-себестоимость, P&L, дашборд и mock-синхронизация Ozon/WB. Полное ТЗ: [`WitnessDone/INPUT/TECH_SPEC.md`](WitnessDone/INPUT/TECH_SPEC.md).

## Архитектура

| Слой | Каталог | Назначение |
|------|---------|------------|
| UI | `src/app/`, `src/components/` | Next.js App Router, страницы и формы |
| API | `src/app/api/` | Route Handlers, Zod-валидация |
| Домен | `src/domain/` | FIFO, финансовые агрегаты (без Prisma) |
| Инфраструктура | `src/infrastructure/` | Prisma, сервисы, отчёты, интеграции |
| Данные | `prisma/` | схема, миграции, seed |

Оракулы seed на период **2025-12-01 … 2025-12-07** (все МП): выручка **6 900 ₽**, COGS **4 000 ₽**, расходы **1 290 ₽**, чистая прибыль **1 610 ₽**, маржа **23,33%**, остатки **2 800 ₽** (см. TECH_SPEC §12).

## Локальный запуск

```bash
docker compose up -d db
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run seed
npm run dev
```

Приложение: [http://localhost:3000](http://localhost:3000). PostgreSQL в Docker слушает порт **5433** (см. `.env.example`).

Даты seed и отчётов — часовой пояс **Europe/Moscow** (`prisma/seed.ts`).

## Переменные окружения

| Переменная | Назначение |
|------------|------------|
| `DATABASE_URL` | PostgreSQL (локально `localhost:5433`) |
| `INTERNAL_API_TOKEN` | Ожидаемое значение заголовка `X-Internal-Token` для `/api/*` |
| `SKIP_API_AUTH` | В `development` со значением `true` отключает проверку токена (ADR-0002) |

В production-подобном режиме клиенты API должны передавать заголовок `X-Internal-Token`. В dev UI ходит same-origin без токена при включённом bypass.

## SQL-отчёт

Файл [`queries/reports.sql`](queries/reports.sql) — прибыль и маржа по **товарам** и **маркетплейсам** за параметризованный период (`:from`, `:to`).

```bash
# через dev-helper (рекомендуется)
npx tsx scripts/run-reports-sql.ts 2025-12-01 2025-12-07

# или psql (подставьте даты в -v)
psql "$DATABASE_URL" -v from="'2025-12-01'" -v to="'2025-12-07'" -f queries/reports.sql
```

Сверка с REST: `GET /api/reports/products` и `GET /api/reports/marketplaces` — допуск округления **0,01 ₽**.

## Проверки

```bash
npm run lint
npm run typecheck
npm run test
npm run build

# E2E product smoke (нужны migrate + seed, SKIP_API_AUTH=true)
npx playwright install chromium
SKIP_API_AUTH=true npm run test:e2e
```

Полный контур Witness Done: [`WitnessDone/OUTPUT/tooling/verify-commands.md`](WitnessDone/OUTPUT/tooling/verify-commands.md).

Перед staging/promote: `NODE_ENV=test node WitnessDone/SEED/sp-tools/sp-verify.mjs --gate pre_release --root .` (акты в `WitnessDone/OUTPUT/evidence/`).

## CI

GitHub Actions: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) — `lint`, `typecheck`, `test` (Postgres service + migrate + seed), `build`, Playwright product-smoke (`test:e2e`). Секреты в репозиторий не коммитятся; в CI используются заглушки `INTERNAL_API_TOKEN` и `SKIP_API_AUTH=true` для тестов и e2e.