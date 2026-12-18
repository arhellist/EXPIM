# Domain Spec: Reporting

Границы: KPI дашборда, REST-отчёты по товарам и МП, SQL `queries/reports.sql`. Период — календарные дни **Europe/Moscow**, inclusive.

### Requirement: Оракулы seed на дашборде

Система MUST на seed-данных за 2025-12-01 … 2025-12-07 (все МП) отдавать KPI: выручка **6 900 ₽**, COGS **4 000 ₽**, расходы **1 290 ₽**, чистая прибыль **1 610 ₽**, маржа **23,33%**, остатки **2 800 ₽** (TECH_SPEC §12).
API `GET /api/dashboard` SHALL использовать те же агрегаты, что и доменные правила в `domain-rules.md`.

#### Scenario: happy path
- GIVEN БД после `npm run seed` и пересчёта FIFO
- WHEN `GET /api/dashboard?from=2025-12-01&to=2025-12-07`
- THEN поля `kpi.revenue`, `kpi.cogs`, `kpi.netProfit`, `kpi.marginPercent` MUST совпасть с оракулами ±0,01

#### Scenario: negative / boundary
- GIVEN период без продаж (`from=2020-01-01&to=2020-01-07`)
- WHEN запрос дашборда за пустой интервал
- THEN выручка MUST быть **0**, маржа MUST быть **0%** (деление на ноль не допускается)

### Requirement: Согласованность SQL и API отчётов

Система MUST давать в `queries/reports.sql` те же итоги по товарам и маркетплейсам, что `GET /api/reports/products` и `GET /api/reports/marketplaces`.
Скрипт `scripts/run-reports-sql.ts` SHALL подставлять параметры `:from`/`:to` без изменения бизнес-логики SQL.

#### Scenario: happy path
- GIVEN seed и период 2025-12-01 … 2025-12-07
- WHEN выполняется `runReportsSql` и REST-отчёты за тот же период
- THEN расхождение по revenue/cogs/expenses/net на строку MUST быть ≤ **0,01 ₽**

#### Scenario: negative / boundary
- GIVEN некорректные даты `from > to` в REST
- WHEN клиент запрашивает `/api/reports/products`
- THEN API MUST ответить **400** `VALIDATION_ERROR`, SQL-helper MUST не маскировать такую ошибку в автотестах