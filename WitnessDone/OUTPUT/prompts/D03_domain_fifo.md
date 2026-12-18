# === DEV PROMPT: D03_domain_fifo ===

РОЛЬ: backend

GATE: none

ЗАВИСИТ ОТ: D02

## SIZE_BUDGET

| Поле | Значение |
|------|----------|
| surfaces | domain |
| produces_count | 5 |
| entity | FifoConsumption + FinancialTransaction |
| delivery_slice | S2 |
| split_group | none |
| split_from | none |
| size_ok | yes |

## ЦЕЛЬ

Реализовать чистую доменную логику FIFO, агрегаты финансов и `recalculateProductFromDate` с покрытием Vitest по оракулам §12.

## CONSUMES

- WitnessDone/OUTPUT/docs/adr/0003-fifo-recalc-strategy.md — алгоритм пересчёта
- WitnessDone/OUTPUT/specs/domain-rules.md — COGS 1800/1000/1200; формулы P&L
- WitnessDone/OUTPUT/specs/data-model.md — поля лотов и consumptions

## CONTEXT_PACK

| pack_id | P02 |
| pack_path | `OUTPUT/context/packs/P02.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. **Domain actor**: функция `consumeFifo(lots, quantity)` сортирует лоты по `(receivedAt asc, id asc)`, списывает партии, возвращает `{ consumptions[], totalCogs }`; при нехватке — `InsufficientStockError`.
2. `buildFinancialEntries` из продаж/расходов/возвратов пишет типы `REVENUE|COGS|EXPENSE|RETURN_*` в модель FT без Prisma-типов в `src/domain`.
3. `aggregatePeriodMetrics` считает выручку, COGS, расходы, чистую, маржу %, стоимость остатков по `domain-rules.md`.
4. **Infrastructure wire** (интерфейс репозитория): `recalculateProductFromDate(productId, fromDate)` в транзакции — удалить consumptions/COGS FT для sale items с `soldAt >= fromDate`, восстановить `quantityRemaining`, заново применить FIFO по хронологии продаж товара.
5. Источник чисел для тестов seed-oracle — `domain-rules.md` и §12 TECH_SPEC (6900/4000/1290/1610/23.33%/2800).

## INVARIANTS

1. FIFO порядок строго `receivedAt`, затем `id` (стабильная сортировка).
2. COGS строки продажи = сумма `FifoConsumption.amount` для sale items.
3. `InsufficientStockError` не частично списывает лоты (atomic consume).
4. Пересчёт не оставляет дубликатов `FifoConsumption` или COGS FT на те же sale items.
5. Маржа 0% при нулевой выручке (деление защищено).
6. Доменные модули не импортируют `@prisma/client`.
7. Денежная арифметика через decimal-библиотеку или целые копейки (без `number` для денег в расчётах).

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A03.1 | лоты А 800+1000 | продажа 2 шт | COGS 1800 |
| A03.2 | после A03.1 | продажа 1 шт А | COGS 1000 |
| A03.3 | лоты Б по 600 | продажа 2 шт | COGS 1200 |
| A03.4 | остаток 1 | продажа 5 шт | InsufficientStockError |
| A03.5 | полный seed-набор | aggregate 01–07.12 | выручка 6900, COGS 4000, расходы 1290, прибыль 1610, маржа 23.33% |
| A03.6 | backdating поступление | recalculateProductFromDate | consumptions и COGS пересобраны без дублей |
| A03.7 | пустые продажи в периоде | маржа | 0% без NaN |

## FIT_CHECKS

| module | gap fifo-domain |
| app_contracts | GET /api/dashboard |
| runtime_trace_required | no |
| depends_done | D02 |
| acceptance_ops | |
| pre_ci | required |

## VERIFICATION_TAX

| level | L2 |
| verify_cmd | `sp-verify --d D03 --gate pre_ci` |
| evidence | `OUTPUT/evidence/D03.json` |
| review | `sp review D03 --verdict supports` |

## MUTATION_TARGET

| threshold | 0.6 |
| scope | src/domain/fifo/**, src/domain/finance/** |

## PROPERTIES

| P03.1 | consumeFifo не меняет порядок при равных датах | @property P03.1 |

## PRODUCES

- package.json
- package-lock.json
- vitest.config.ts
- src/domain/fifo/consume.ts
- src/domain/fifo/errors.ts
- src/domain/finance/aggregates.ts
- src/domain/finance/types.ts
- src/infrastructure/recalc/recalculateProductFromDate.ts

Тесты:

- tests/fifo.test.ts — A03.1–A03.4, P03.1
- tests/finance-seed-oracles.test.ts — A03.5, A03.7
- tests/recalc.test.ts — A03.6

## НЕ ТРОГАТЬ

- src/app/api/** (D04–D06)
- prisma/schema.prisma кроме согласования типов с domain types

## PRE-CHECK

- [ ] D02 done; pack P02; тест-план `OUTPUT/tests/test-plan-D03_domain_fifo.md`

## ОГРАНИЧЕНИЯ

- TS strict; комментарии на русском у FIFO/пересчёта.
- Сверить с `OUTPUT/tests/test-plan-D03_domain_fifo.md`.
- CONFLICTS: none.

## ТРЕБУЕМЫЙ ФОРМАТ ВЫВОДА

- Код в PRODUCES; тесты с `@acceptance A03.k`; обновить тест-план и `OUTPUT/roadmaps/progress.md`.

## ЧЕКЛИСТ ПОСЛЕ ГЕНЕРАЦИИ

- [ ] `sp-verify --d D03 --gate pre_ci` → `tax_pass: true`
- [ ] Все `A03.*` зелёные; `proof_debt` пуст

## STOP

Остановись после PRODUCES + **pre_ci verify**. Не начинай D04.

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

# === КОНЕЦ ===