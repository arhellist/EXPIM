# === DEV PROMPT: D05_sales_api ===

РОЛЬ: backend

GATE: none

ЗАВИСИТ ОТ: D03, D04

## SIZE_BUDGET

| surfaces | api |
| produces_count | 4 |
| entity | Sale |
| delivery_slice | S4 |
| size_ok | yes |

## ЦЕЛЬ

Реализовать GET/POST `/api/sales` с FIFO-списанием, записями `financial_transactions` и отказом 409 при нехватке остатка.

## CONSUMES

- WitnessDone/OUTPUT/specs/openapi-outline.md — POST sales, 409 INSUFFICIENT_STOCK
- WitnessDone/OUTPUT/specs/domain-rules.md — unitPrice за единицу
- WitnessDone/OUTPUT/docs/adr/0003-fifo-recalc-strategy.md

## CONTEXT_PACK

| pack_id | P03 |
| pack_path | `OUTPUT/context/packs/P03.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. POST: `marketplace`, `soldAt`, `items[{ productId, quantity, unitPrice }]`, optional external ids.
2. Транзакция: загрузить лоты товара, `consumeFifo`, persist Sale/SaleItems, FifoConsumption, FT (`REVENUE` + `COGS`).
3. При `InsufficientStockError` — rollback, ответ 409 `INSUFFICIENT_STOCK` с деталями sku/qty.
4. Backdating `soldAt` — `recalculateProductFromDate` для каждого затронутого product.
5. GET — список продаж с items и суммой строки; Zod на входе.

## INVARIANTS

1. Одна продажа — atomic: sale + fifo + FT или ничего.
2. COGS FT сумма = сумме consumptions sale items.
3. Выручка строки = quantity × unitPrice (REVENUE FT).
4. 409 только на бизнес-правило остатка, не на validation (400).
5. Marketplace enum OZON | WB только.
6. Идемпотентность `idempotencyKey` optional: повтор POST с тем же ключом не дублирует sale.

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A05.1 | достаточный остаток | POST sale | 201 + consumptions |
| A05.2 | остаток < qty | POST | 409 INSUFFICIENT_STOCK |
| A05.3 | seed DB | POST duplicate idempotencyKey | 200/201 без второй sale |
| A05.4 | invalid marketplace | POST | 400 |
| A05.5 | после POST | GET /api/sales | sale с items |
| A05.6 | успешная продажа | financial_transactions | REVENUE и COGS записи |
| A05.7 | backdated soldAt | POST | recalc пересобрал fifo |

## FIT_CHECKS

| app_contracts | GET /api/sales, POST /api/sales |
| depends_done | D03, D04 |

## VERIFICATION_TAX

| level | L2 |

## PRODUCES

- src/app/api/sales/route.ts
- src/lib/validation/sales.ts
- src/infrastructure/services/createSale.ts
- src/infrastructure/repositories/saleRepository.ts

Тесты:

- tests/api/sales.test.ts — A05.1–A05.7

## НЕ ТРОГАТЬ

- /api/dashboard (D06)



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

- [ ] `sp-verify --d D05 --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

# === КОНЕЦ ===