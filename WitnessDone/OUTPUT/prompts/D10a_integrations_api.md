# === DEV PROMPT: D10a_integrations_api ===

РОЛЬ: backend

GATE: none

ЗАВИСИТ ОТ: D03, D05

## SIZE_BUDGET

| surfaces | api |
| produces_count | 5 |
| entity | MarketplaceSyncJob |
| delivery_slice | S7 |
| size_ok | yes |

## ЦЕЛЬ

Mock-адаптеры Ozon/WB, sync-сервис с raw payload, jobs и идемпотентным upsert продаж/расходов через POST `/api/integrations/:marketplace/sync`.

## CONSUMES

- WitnessDone/INPUT/TECH_SPEC.md — §6 интеграции, идемпотентность
- WitnessDone/OUTPUT/specs/data-model.md — MarketplaceRawPayload, SyncJob
- WitnessDone/OUTPUT/specs/openapi-outline.md — integrations paths

## CONTEXT_PACK

| pack_id | P03 |
| pack_path | `OUTPUT/context/packs/P03.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. Интерфейс `MarketplaceAdapter`: `fetchSales`, `fetchReturns`, `fetchExpenses` — реализации `MockOzonAdapter`, `MockWBAdapter` читают JSON из `mocks/ozon/`, `mocks/wb/` (**не** дублировать seed externalSaleId без тестового набора).
2. POST sync: сохранить `MarketplaceRawPayload` → создать `MarketplaceSyncJob` RUNNING → upsert sales/expenses по `externalSaleId`/`idempotencyKey` → вызвать createSale pipeline D05 → COMPLETED + stats JSON.
3. GET `/api/integrations/jobs` — список jobs с статусами.
4. Повторный sync с теми же внешними id не создаёт дубликатов продаж/расходов.
5. Ошибка адаптера → job FAILED, raw payload сохранён.

## INVARIANTS

1. Raw payload всегда персистится до обработки.
2. Идемпотентность по внешним ключам продаж обязательна.
3. Mock файлы в репозитории продукта, не в WitnessDone/INPUT.
4. Нет HTTP к реальным Ozon/WB.
5. Sync мутирует данные только через сервисы D05 (FIFO+FT).
6. marketplace path param только `ozon`|`wb` (lowercase → map enum).

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A10.1 | mocks loaded | POST sync ozon | job COMPLETED, raw saved |
| A10.2 | A10.1 | repeat sync same payload | sale count unchanged |
| A10.3 | mock WB | POST sync wb | expenses/sales upserted |
| A10.4 | invalid marketplace | POST | 400 |
| A10.5 | after sync | GET jobs | job in list |
| A10.6 | broken mock file | sync | job FAILED, no partial orphan sales |
| A10.7 | new external id | sync | new sale + fifo |

## FIT_CHECKS

| app_contracts | POST /api/integrations/{marketplace}/sync, GET /api/integrations/jobs |
| depends_done | D03, D05 |

## VERIFICATION_TAX

| level | L2 |

## PRODUCES

- src/infrastructure/marketplace/types.ts
- src/infrastructure/marketplace/MockMarketplaceAdapters.ts
- src/infrastructure/marketplace/syncMarketplace.ts
- src/app/api/integrations/[marketplace]/sync/route.ts
- src/app/api/integrations/jobs/route.ts

Тесты:

- tests/api/integrations-sync.test.ts — A10.1–A10.7

Фикстуры mock JSON лежат в каталогах ozon и wb под корнем mocks (данные, не в PRODUCES).

## НЕ ТРОГАТЬ

- Seed sales external ids без тестового набора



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

- [ ] `sp-verify --d D10a --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

# === КОНЕЦ ===