# === DEV PROMPT: D06_dashboard_reports_api ===

РОЛЬ: backend

GATE: none

ЗАВИСИТ ОТ: D05

## SIZE_BUDGET

| surfaces | api |
| produces_count | 6 |
| entity | FinancialTransaction |
| delivery_slice | S5 |
| size_ok | yes |

## ЦЕЛЬ

Отдать read-API дашборда, отчётов, остатков, товаров и drill-down операций с фильтрами периода и маркетплейса по оракулам §12.

## CONSUMES

- WitnessDone/OUTPUT/specs/openapi-outline.md — dashboard, reports, operations, inventory, products
- WitnessDone/OUTPUT/specs/domain-rules.md — агрегаты периода
- WitnessDone/INPUT/TECH_SPEC.md — §14 API, KPI latency < 2s seed

## CONTEXT_PACK

| pack_id | P03 |
| pack_path | `OUTPUT/context/packs/P03.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. `GET /api/dashboard?from&to&marketplace?` — использовать `aggregatePeriodMetrics` + серии по дням для графиков, топ товаров, структура расходов, KPI cards data.
2. `GET /api/reports/products` и `/marketplaces` — строки P&L по sku/МП за период.
3. `GET /api/inventory` — остатки и партии FIFO по продуктам.
4. `GET /api/products` — каталог + mappings МП.
5. `GET /api/operations/:type/:id/details` — drill-down: sale/purchase/expense → связанные fifo, ft, expense lines (type enum зафиксировать в zod).
6. Zod query dates ISO; marketplace optional filter согласован на всех endpoints.

## INVARIANTS

1. Фильтр marketplace сужает выручку/расходы/KPI согласованно на dashboard и reports.
2. Период inclusive по `soldAt`/`occurredAt` согласно domain-rules.
3. Drill-down не отдаёт сырые секреты; только бизнес-поля.
4. Оракулы seed 01–07.12 все МП: 6900/4000/1290/1610/23.33%/2800.
5. Ошибка 400 на невалидные даты from>to.
6. Ответы JSON стабильной формы для UI D09.

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A06.1 | seed | GET dashboard all MP 01–07.12 | оракулы §12 |
| A06.2 | seed | dashboard marketplace=OZON | KPI subset согласован с отчётом Ozon |
| A06.3 | seed | GET reports/products | строки по Товар А/Б |
| A06.4 | seed | GET reports/marketplaces | Ozon+WB |
| A06.5 | seed | GET inventory | остаток стоимость 2800 |
| A06.6 | sale id | GET operations/sale/:id/details | fifo + revenue + expenses |
| A06.7 | from>to | GET dashboard | 400 |
| A06.8 | seed | GET products | mappings OZON-A-001 |

## FIT_CHECKS

| app_contracts | GET /api/dashboard, GET /api/reports/products, GET /api/reports/marketplaces, GET /api/inventory, GET /api/products, GET /api/operations/{type}/{id}/details |
| depends_done | D05 |

## VERIFICATION_TAX

| level | L2 |

## PRODUCES

- src/lib/validation/reports.ts
- src/infrastructure/queries/reporting.ts
- src/lib/api/errors.ts
- src/app/api/dashboard/route.ts
- src/app/api/reports/products/route.ts
- src/app/api/reports/marketplaces/route.ts
- src/app/api/inventory/route.ts
- src/app/api/products/route.ts
- src/app/api/operations/[type]/[id]/details/route.ts

Тесты:

- tests/api/dashboard-reports.test.ts — A06.1–A06.8

## НЕ ТРОГАТЬ

- UI страницы (D09)
- queries/reports.sql (D11)



## MUTATION_TARGET

| Поле | Значение |
|------|----------|
| threshold | 0.6 |
| scope | globs из PRODUCES (без тестов) |
| equivalent_policy | `require_test_plan_ref` |

## PROPERTIES

| ID | Инвариант / property | Тест |
|----|----------------------|------|
| — | N/A — property-based опционально | — |

## PRE-CHECK (выполнить до начала кода)

- [ ] CONSUMES и CONTEXT_PACK `validation_ok: yes`
- [ ] `depends_done` в progress помечены done
- [ ] `size_ok: yes`; HOW/INVARIANTS/ACCEPTANCE заполнены
- [ ] Decision lock: нет незафиксированных «на усмотрение»

## ОГРАНИЧЕНИЯ

- TypeScript strict; автотесты = сценарии ACCEPTANCE (`catalogs/typing-and-tests.md`).
- Комментарии на русском у FIFO/финансов/интеграций.
- Без секретов в git; UI — `design-notes.md` где применимо.
- CONFLICTS: `OUTPUT/docs/07_conflicts.md` — none.

## ТРЕБУЕМЫЙ ФОРМАТ ВЫВОДА

- Код в PRODUCES; тесты с `@acceptance Axx.k`; обновить `OUTPUT/roadmaps/progress.md`.

## ЧЕКЛИСТ ПОСЛЕ ГЕНЕРАЦИИ

- [ ] `sp-verify --d D06 --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

# === КОНЕЦ ===