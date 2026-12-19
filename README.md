# EXPIM

**EXPIM** — внутренний прототип управленческой аналитики для товарного e-commerce на маркетплейсах (Ozon, Wildberries): остатки, FIFO-себестоимость, P&L, дашборд и **mock**-синхронизация без реальных API МП.

Полное ТЗ: [`WitnessDone/INPUT/TECH_SPEC.md`](WitnessDone/INPUT/TECH_SPEC.md). UI ориентирован на тёмную тему из `WitnessDone/INPUT/design/design.html`.

## Возможности v1

- Ручные поступления и продажи с автоматическим FIFO и пересчётом финансов.
- Дашборд KPI, отчёты по товарам и маркетплейсам, drill-down до операций.
- Остатки, возвраты (API + UI `/returns`), журнал финансовых транзакций.
- Имитация sync Ozon/WB: raw payload, jobs, идемпотентность.
- REST API (Next.js Route Handlers), Zod, защита `/api/*` заголовком `X-Internal-Token` (см. ADR-0002 в `WitnessDone/OUTPUT/docs/adr/`).

Seed включает эталон §12 (**2025-12-01 … 2025-12-07**, оракулы **6 900 / 4 000 / 1 290 ₽**…) и **скользящее демо** за последние ~30 дней до даты запуска `npm run seed` (MSK). В UI период по умолчанию — **сегодня** и предыдущие 29 дней; фильтры хранятся в `localStorage`. COGS в продажах считается по **FIFO** (детали — клик по строке на дашборде или в «Продажи»).

## Архитектура

| Слой | Каталог | Назначение |
|------|---------|------------|
| UI | `src/app/`, `src/components/` | Next.js 14 App Router |
| API | `src/app/api/` | Route Handlers, Zod |
| Домен | `src/domain/` | FIFO, финансы (без Prisma) |
| Инфраструктура | `src/infrastructure/` | Prisma, сервисы, интеграции |
| Данные | `prisma/` | схема, миграции, seed |

### Схема архитектуры (задание №1)

```mermaid
flowchart TB
  subgraph client [Браузер]
    UI[Страницы React / TanStack Query]
  end
  subgraph app [Next.js модульный монолит]
    API[Route Handlers /api/*]
    DOM[domain — FIFO чистая логика]
    INF[infrastructure — Prisma сервисы отчёты mock МП]
  end
  DB[(PostgreSQL)]
  MOCK[Файлы mocks/ozon mock sync]
  UI --> API
  API --> DOM
  API --> INF
  INF --> DOM
  INF --> DB
  INF -.-> MOCK
```

### Схема данных (связи таблиц)

Ключевые сущности: **Product**, **PurchaseReceipt** → **PurchaseItem** → **InventoryLot**, **Sale** → **SaleItem** → **FifoConsumption**, **Expense** (комиссия / логистика / реклама), **FinancialTransaction**, **Return**. Связи маркетплейса — **MarketplaceProductMapping**, импорт — **MarketplaceRawPayload** / **MarketplaceSyncJob**.

```mermaid
erDiagram
  Product ||--o{ PurchaseItem : ""
  Product ||--o{ SaleItem : ""
  Product ||--o{ Expense : ""
  Product ||--o{ InventoryLot : ""
  PurchaseReceipt ||--o{ PurchaseItem : ""
  PurchaseItem |o--|| InventoryLot : ""
  Sale ||--o{ SaleItem : ""
  Sale ||--o{ Expense : ""
  SaleItem ||--o{ FifoConsumption : ""
  InventoryLot ||--o{ FifoConsumption : ""
```

Полная схема: [`prisma/schema.prisma`](prisma/schema.prisma). Демо-каталог в [`prisma/seedCatalog.ts`](prisma/seedCatalog.ts): термокружка, набор лопаток и др.; **суммы и даты** как в `about.txt` §12 (`npm run seed`).

### Обоснование технических решений

| Решение | Зачем |
|---------|--------|
| **Модульный монолит** (UI+API+домен в одном репо) | Быстрый прототип, единые типы и деплой; границы пакетов `domain` / `infrastructure` позволяют вынести сервисы позже без переписывания FIFO. |
| **PostgreSQL + Prisma** | OLTP, миграции, `Decimal` для денег; seed воспроизводит оракулы ТЗ. |
| **FIFO в `domain`** | Себестоимость независима от UI и ORM; тестируется Vitest без БД. |
| **Expense по типам** | Комиссия / логистика / реклама — отдельные строки, в UI сводятся как в задании. |
| **Mock Ozon/WB** | Нет вызовов реальных кабинетов; sync читает JSON, идемпотентность по ключам. |
| **X-Internal-Token + SKIP в dev** | Минимальная защита API; локально UI без токена при `SKIP_API_AUTH=true`. |

Стек: Node.js **20+**, TypeScript strict, PostgreSQL **15+**, Prisma, TanStack Query, Recharts, Tailwind. Локально БД — **Docker Compose**; приложение — `npm run dev` / `npm run start`.

## Требования

| Компонент | Версия / примечание |
|-----------|---------------------|
| Node.js | 20 LTS или новее |
| npm | 9+ (в репозитории есть `package-lock.json`) |
| PostgreSQL | 15+ (в dev — контейнер из `docker-compose.yml`) |
| Docker | только для локальной БД (Compose v2) |
| Git | клонирование репозитория |

Для E2E дополнительно: `npx playwright install chromium`.

## Развертывание для разработки

Клонирование и первый запуск:

```bash
git clone https://github.com/arhellist/EXPIM.git
cd EXPIM

docker compose up -d db
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run seed
npm run dev
```

- UI и API: [http://localhost:3000](http://localhost:3000)
- PostgreSQL на хосте: порт **5433** → контейнер `5432` (см. `DATABASE_URL` в `.env.example`)
- Проверка живости: `GET /api/health` → `200` и `{"ok":true}` (без аутентификации)

Остановка БД:

```bash
docker compose down          # данные в volume сохраняются
docker compose down -v       # удалить volume (чистая БД)
```

## Развертывание staging / production

Модель v1: **один процесс Next.js** + **внешний PostgreSQL** (managed DB или свой сервер). Docker Compose в репозитории описывает только БД для разработки.

### 1. Подготовка БД

Создайте базу и пользователя с правами на DDL (для миграций Prisma). Пример строки подключения:

```text
postgresql://USER:PASSWORD@HOST:5432/expim?schema=public
```

На сервере приложения (или в CI перед стартом):

```bash
export DATABASE_URL="postgresql://..."
npx prisma migrate deploy
```

**Seed** (`npm run seed`) — для демо и тестовых стендов. На production с реальными данными seed **не запускайте** без явной необходимости (перезапишет демо-данные, если скрипт это делает — см. `prisma/seed.ts`).

### 2. Сборка и запуск приложения

```bash
git clone https://github.com/arhellist/EXPIM.git
cd EXPIM
npm ci

cp .env.example .env
# отредактируйте .env (см. таблицу ниже)

npx prisma migrate deploy
npm run build
npm run start
```

По умолчанию Next слушает порт **3000**. Задайте `PORT`, если нужен другой (стандартная переменная окружения Node/Next).

Рекомендуется запускать процесс через **systemd**, **PM2** или оркестратор PaaS (Render, Fly.io, VPS + reverse proxy), с автоматическим рестартом и логированием stdout.

### 3. Reverse proxy и TLS

Перед приложением — nginx, Caddy или облачный LB:

- Проксирование на `http://127.0.0.1:3000`
- HTTPS на границе
- Заголовки `Host`, `X-Forwarded-Proto` — по документации вашего хостинга Next.js

### 4. Production: безопасность API

| Переменная | Development | Staging / Production |
|------------|-------------|----------------------|
| `DATABASE_URL` | localhost:5433 | URL managed Postgres |
| `INTERNAL_API_TOKEN` | любой секрет в `.env` | **длинный случайный секрет**, не в git |
| `SKIP_API_AUTH` | `true` удобно для UI без токена | **не задавать** или `false`; иначе API открыт |
| `NODE_ENV` | `development` | `production` |

В production-подобном режиме запросы к `/api/*` (кроме `/api/health`) должны передавать заголовок `X-Internal-Token` со значением `INTERNAL_API_TOKEN`. Браузерный UI в v1 рассчитан на same-origin; для внешних клиентов API настройте прокси или доработайте клиент.

### 5. Обновление версии

```bash
git pull
npm ci
npx prisma migrate deploy
npm run build
# перезапуск процесса (systemd / PM2 / платформа)
```

Откат кода — предыдущий git-тег/коммит и повторная сборка. Откат миграций Prisma вручную только по плану (v1 не автоматизирует down-migrations).

### 6. Проверка после выката

```bash
curl -sS https://ВАШ_ДОМЕН/api/health
npm run lint && npm run typecheck && npm test   # на стенде или в CI перед promote
```

Полный продуктовый контур локально: `SKIP_API_AUTH=true npm run test:e2e` (см. раздел «Проверки»).

## Переменные окружения

| Переменная | Обязательно | Назначение |
|------------|-------------|------------|
| `DATABASE_URL` | да | PostgreSQL |
| `INTERNAL_API_TOKEN` | да в prod | Секрет для `X-Internal-Token` на `/api/*` |
| `SKIP_API_AUTH` | нет | `true` только в `development` — bypass auth (ADR-0002) |

Пример: [`.env.example`](.env.example). Файл `.env` **не коммитить**.

## SQL-запрос для отчётности

Файл [`queries/reports.sql`](queries/reports.sql) — прибыль и маржа по **товарам** и **маркетплейсам** за параметризованный период (`:from`, `:to`). COGS в SQL берётся из таблицы `FifoConsumption` (списания лотов в хронологии поступлений).

```bash
npx tsx scripts/run-reports-sql.ts 2025-12-01 2025-12-07

psql "$DATABASE_URL" -v from="'2025-12-01'" -v to="'2025-12-07'" -f queries/reports.sql
```

Сверка с REST: `GET /api/reports/products`, `GET /api/reports/marketplaces` — допуск **0,01 ₽**.

Пример фрагмента (агрегация COGS по FIFO для отчёта по товарам):

```sql
SELECT si."productId", SUM(fc.amount) AS cogs
FROM "FifoConsumption" fc
INNER JOIN "SaleItem" si ON si.id = fc."saleItemId"
INNER JOIN "Sale" s ON s.id = si."saleId"
WHERE s."soldAt" >= (:from::text || 'T00:00:00+03:00')::timestamptz
  AND s."soldAt" <= (:to::text || 'T23:59:59.999+03:00')::timestamptz
GROUP BY si."productId";
```

Полный скрипт — в [`queries/reports.sql`](queries/reports.sql).

## Автотесты ключевой бизнес-логики

| Тест | Что проверяет |
|------|----------------|
| [`tests/fifo.test.ts`](tests/fifo.test.ts) | Домен FIFO: порядок партий, недостаток остатка, восстановление при возврате |
| [`tests/finance-seed-oracles.test.ts`](tests/finance-seed-oracles.test.ts) | Агрегаты P&amp;L seed на 01–07.12 (выручка, COGS, расходы, маржа) |
| [`tests/db/seed-oracles.test.ts`](tests/db/seed-oracles.test.ts) | Воспроизводимость seed и стоимость остатков §12 |
| [`tests/recalc.test.ts`](tests/recalc.test.ts) | Пересчёт при backdating без дублей проводок |
| [`tests/platform/reports-sql.test.ts`](tests/platform/reports-sql.test.ts) | Согласованность SQL-отчёта и REST API |

Запуск: `npm run test` или быстрее `npm run test:fast`.

## Проверки

```bash
npm run lint
npm run typecheck
npm run test          # полный набор (~3–4 мин с БД)
npm run test:fast     # без tests/smoke (без next build), для итераций (~2 мин)
npm run build

npx playwright install chromium
SKIP_API_AUTH=true npm run test:e2e
```

Witness Done (релизный гейт): [`WitnessDone/OUTPUT/tooling/verify-commands.md`](WitnessDone/OUTPUT/tooling/verify-commands.md).

```bash
NODE_ENV=test node WitnessDone/SEED/sp-tools/sp-verify.mjs --gate pre_release --root .
```

## CI

GitHub Actions: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) — `lint`, `typecheck`, `test` (Postgres service + migrate + seed), `build`, Playwright `test:e2e`. Секреты в git не хранятся; в CI используются `INTERNAL_API_TOKEN=ci-placeholder-token` и `SKIP_API_AUTH=true`.

## Репозиторий

- GitHub: [https://github.com/arhellist/EXPIM](https://github.com/arhellist/EXPIM)

## Лицензия и статус

Внутренний прототип по тестовому заданию EXPIM. Не предназначен для публичного multi-tenant production без доработок (роли, реальные API МП — см. TECH_SPEC §2 «Позже»).