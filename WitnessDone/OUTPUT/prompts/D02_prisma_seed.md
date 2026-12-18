# === DEV PROMPT: D02_prisma_seed ===

РОЛЬ: DBA

GATE: human confirm before coding

> L3 money / quotas / ledger / payments → **обязательно** `human confirm before coding`.

ЗАВИСИТ ОТ: D01

## SIZE_BUDGET

| Поле | Значение |
|------|----------|
| surfaces | db |
| produces_count | 4 |
| entity | все сущности §5 TECH_SPEC |
| delivery_slice | S1 |
| split_group | none |
| split_from | none |
| size_ok | yes |

## ЦЕЛЬ

Описать Prisma-схему EXPIM, применить миграции и загрузить seed §12 с денежными оракулами на период 2025-12-01…07.

## CONSUMES

- WitnessDone/OUTPUT/specs/data-model.md — модели, индексы, Decimal(14,2)
- WitnessDone/OUTPUT/specs/domain-rules.md — оракулы выручки/COGS/расходов/остатков
- WitnessDone/INPUT/TECH_SPEC.md — §5 сущности, §12 seed-таблицы

## CONTEXT_PACK

| Поле | Значение |
|------|----------|
| pack_id | P01 |
| pack_path | `OUTPUT/context/packs/P01.md` |
| retrieve_query | none |
| max_chunks | ≤12 |
| validation_ok | yes |

## HOW (алгоритм)

1. **DBA** после human confirm создаёт `prisma/schema.prisma` со всеми моделями TECH_SPEC §5 (Product, PurchaseReceipt/Item, InventoryLot, Sale/SaleItem, Return, Expense, FifoConsumption, FinancialTransaction, Marketplace*, AuditLog).
2. Индекс FIFO: `(productId, receivedAt, id)` на `InventoryLot`; уникальности маппингов МП и внешних ключей продаж.
3. `prisma migrate` — начальная миграция; денежные поля `Decimal @db.Decimal(14, 2)`, количества `Int`.
4. `prisma/seed.ts`: Товар А/Б, поступления 01/03/04.12, продажи 05–07.12, расходы с `occurredAt` = дата продажи той же связки МП+товар; маппинги `OZON-A-001`, `WB-A-001`, `OZON-B-001`.
5. Seed заполняет только данные §12 (лоты, продажи, расходы, маппинги); `FifoConsumption` и COGS в `financial_transactions` могут отсутствовать до D05 — тесты D02 проверяют выручку по `sale_items`, сумму `expenses` и стоимость остатков по лотам (2800), не полный COGS 4000.
6. Human confirm (GATE): spot-check SQL — выручка периода 6900, расходы 1290, остатки qty×unitCost 2800; подпись в журнале intake/decision при необходимости.

## INVARIANTS

1. Все денежные суммы — `Decimal(14,2)`, не float в TS на границе seed.
2. `PurchaseItem` создаёт ровно один `InventoryLot` 1:1.
3. Seed не импортирует mock JSON Ozon/WB (только прямые записи).
4. SKU товаров уникальны; статусы продуктов допускают продажи.
5. Даты seed строго как §12 (UTC или local consistent — зафиксировать Europe/Moscow в README черновике).
6. Миграции воспроизводимы на чистой БД (`migrate deploy`).
7. После seed количества остатков: Товар А 1 шт @ 1000; Товар Б 3 шт @ 600.

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A02.1 | migrate+seed | SUM sale revenue периода 01–07.12 | 6900.00 |
| A02.2 | seed | SUM expenses период | 1290.00 |
| A02.3 | seed | inventory value oracle | 2800.00 (qty×unitCost лотов) |
| A02.4 | seed | лоты Товар А | 1×1000 + история 800/1000 партий |
| A02.5 | пустая БД | `prisma migrate deploy` | успех без ручных правок |
| A02.6 | seed | маппинги МП | OZON-A-001, WB-A-001, OZON-B-001 |
| A02.7 | повторный seed | идемпотентность скрипта | без дублей SKU/документов (upsert или truncate+seed) |

## FIT_CHECKS

| Поле | Значение |
|------|----------|
| module | none |
| conflicts_ref | none |
| app_contracts | none |
| runtime_trace_required | yes |
| depends_done | D01 |
| eco_invariants | no-secrets |
| acceptance_ops | A02.1, A02.2, A02.3 (spot-check SQL на human confirm) |
| pre_ci | required |
| pre_release | skip |

## VERIFICATION_TAX

| Поле | Значение |
|------|----------|
| level | L3 |
| verify_cmd | `sp-verify --d D02 --gate pre_ci` |
| evidence | `OUTPUT/evidence/D02.json` |
| done_forbidden_unless | `tax_pass=true`, все `A02.*`, trace.json присутствует |
| review | `sp review D02 --verdict supports` |

## MUTATION_TARGET

| threshold | 0.8 |
| scope | prisma/schema.prisma, prisma/seed.ts |
| equivalent_policy | require_test_plan_ref |

## PROPERTIES

| — | N/A |

## PRODUCES

- prisma/schema.prisma
- prisma/migrations/** — начальная миграция
- prisma/seed.ts
- src/infrastructure/prisma/client.ts — singleton PrismaClient

Тесты:

- tests/db/seed-oracles.test.ts — A02.1–A02.4, A02.7

## НЕ ТРОГАТЬ

- src/app/api/** (D04+)
- mocks/** наполнение (D10a)

## PRE-CHECK

- [ ] D01 done; DATABASE_URL из compose; human confirm GATE пройден

## ОГРАНИЧЕНИЯ

- Prisma 5+; PostgreSQL 15+.
- Комментарии на русском у нетривиальной логики seed.
- Домен FIFO не дублировать в seed — только данные и согласованные суммы §12.



| Поле | Значение |
|------|----------|
| threshold | 0.8 |
| scope | globs из PRODUCES (без тестов) |
| equivalent_policy | `require_test_plan_ref` |


## STOP

После pre_ci + trace; не начинать D03 без progress.

# === КОНЕЦ ===