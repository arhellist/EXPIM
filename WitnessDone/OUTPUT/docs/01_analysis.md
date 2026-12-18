# Анализ ТЗ

> Сгенерировано Witness Done v1.37.0

## Краткое резюме продукта

**EXPIM — управленческая аналитика** — внутренний веб-прототип для товарного e-commerce на Ozon и Wildberries: поступления, продажи, FIFO-остатки, расходы МП, управленческий P&L, отчёты и имитация синхронизации без реальных API. Стек: Next.js App Router + PostgreSQL + Prisma. Дизайн: `INPUT/design/design.html`.

## Бизнес-цели и успех

| Тема | Содержание |
|------|------------|
| Цель 12–24 мес | Единая управленческая картина: остатки, FIFO, выручка, расходы, прибыль по SKU и МП |
| Плательщик / пользователь | Internal, совпадают |
| KPI v1 | Оракулы seed; автотесты; дашборд ≤2 с; фильтры; drill-down; идемпотентный sync |
| Монетизация | Нет |
| GTM / SEO | OUT OF SCOPE |
| Анти-цели | Реальные API МП, бухучёт, RBAC, SLA |

### Трассировка цель/KPI → фичи v1

| KPI / цель | Фичи v1 |
|------------|---------|
| Оракулы 6900/4000/1290/1610/23,33%/2800 | Seed, FIFO, financial_transactions, дашборд API |
| Автотесты FIFO/финансов/sync | domain + Vitest, seed fixtures |
| Дашборд ≤2 с | Агрегации по журналу, индексы |
| Фильтры период/МП | Query params API + UI topbar |
| Drill-down | `/api/operations/:type/:id/details` + UI panel |
| Идемпотентность sync | externalSaleId, idempotencyKey, raw payload |

**business_goals:** ok (заполнены в TECH_SPEC §0 и INPUT/ANSWERS.md).

## Акторы и цели

| Актор | Цель |
|-------|------|
| Собственник / руководитель | Видеть маржу и остатки, принимать решения |
| Разработчик (приёмка EXPIM) | Запуск по README, зелёные тесты, KPI на seed |

## IN / OUT / LATER

См. TECH_SPEC §2 — согласовано с тестовым заданием EXPIM. Каждый IN SCOPE пункт привязан к KPI учёта/FIFO/отчётности.

## Сценарии (P0/P1)

**P0:** дашборд с оракулами; поступления/продажи с FIFO; нехватка остатка; остатки и партии; отчёты; drill-down; mock-sync и повтор sync; backdating пересчёт.

**P1:** возвраты в отчётах (UI минимальный).

## Доменные сущности

14+ сущностей Prisma (Product, Purchase*, InventoryLot, Sale*, Return, Expense, FifoConsumption, FinancialTransaction, Marketplace*, AuditLog). Источник правды чисел для отчётов: **FinancialTransaction** + согласованные агрегации домена.

## Интеграции

Mock Ozon/WB через `MarketplaceAdapter`; JSON в `mocks/`; raw payload и sync jobs в БД.

## Неявные требования (гипотезы)

- Даты расходов в seed = даты связанных продаж (05–07.12.2025), если не указано иное.
- Seed загружается прямым SQL/Prisma seed; mock-sync — отдельный сценарий тестов импорта.
- Outbox/domain events в v1 не обязательны; пересчёт синхронный в транзакции.

## Риски

| Риск | Митигация |
|------|-----------|
| Двойной учёт seed vs sync | Разделить seed и mock fixtures; тест идемпотентности |
| Расхождение отчётов и FIFO | Единый журнал + тесты оракулов |
| Сложность backdating | `recalculateProductFromDate` в одной транзакции, тесты |

## Gaps (некритичные)

1. Даты `occurredAt` расходов в seed — default = дата продажи по МП/товару (зафиксировать в domain-rules).
2. UI списка raw payload на `/integrations` — в макете только jobs; добавить минимальную таблицу raw.
3. Mobile nav — hamburger не нарисован; реализовать по design-notes gap.

## Дизайн-вход

**present** — `INPUT/design/design.html`: dashboard, reports, purchases, sales, inventory, integrations. Токены cyber/neon dark UI. Drill-down в макете — секция на reports + detail-panel на sales/inventory.

## CI/CD (известное из ТЗ)

Local: Docker Postgres, migrate, seed, test, dev. Staging/prod не обязательны для приёмки. Детали — шаг 08.

## Профиль

**custom** — data-platform (идемпотентность, журнал, SQL) + web UI без SaaS-auth.

Отклонения: skip auth-jwt, admin-panel, redis, rate-limiting.

## Рекомендуемые модули LIBRARY (черновик)

| Модуль | Вердикт | KPI |
|--------|---------|-----|
| methodology-architecture | reference | слои |
| logging-pino | adapt/skip | observability |
| crud-table | adapt | таблицы UI |
| auth-jwt, admin-panel, payments, websocket, search, email, redis, rate-limit | skip | OUT OF SCOPE |

Финал на шаге 07.

## Черновик покрытия продукта (D-cut)

| Срез | IN SCOPE | KPI | surfaces | entity | est_produces |
|------|----------|-----|----------|--------|--------------|
| S1 Foundation | Prisma, docker, seed | оракулы | db | all | ≤6 |
| S2 Domain FIFO/Finance | FIFO, пересчёт, журнал | тесты FIFO | domain | lots, fifo, ft | ≤6 |
| S3 Purchases API/UI | поступления | остатки | api,ui | purchase* | ≤6 |
| S4 Sales API/UI | продажи, остаток | COGS | api,ui | sale* | ≤6 |
| S5 Dashboard/Reports | дашборд, отчёты, SQL | KPI 1,4 | api,ui | ft | ≤6 |
| S6 Inventory UI | остатки, партии | 2800 | api,ui | lot | ≤6 |
| S7 Integrations | mock sync, raw, jobs | идемпотентность | api,infra | sync | ≤6 |
| S8 UI shell | layout, design tokens | UX | ui | — | ≤6 |

## Ожидания по шагам 02–10

- **02:** конституция, design-notes из HTML.
- **03:** модульный монолит Next, ADR стека/auth/FIFO.
- **04:** полная data-model, OpenAPI outline, domain-rules с оракулами.
- **05:** threat-model lite (internal token).
- **06:** NFR 2 с дашборд, объём данных.
- **07:** LIBRARY adapt/skip.
- **08:** eslint, docker doc, cicd-and-environments.
- **09:** D-цепочка S1–S8, coverage-matrix, test-plans с @acceptance.
- **10–10b:** assembly, self-audit.