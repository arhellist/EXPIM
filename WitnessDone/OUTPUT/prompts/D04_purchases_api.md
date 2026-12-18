# === DEV PROMPT: D04_purchases_api ===

РОЛЬ: backend

GATE: none

ЗАВИСИТ ОТ: D03

## SIZE_BUDGET

| surfaces | api |
| produces_count | 4 |
| entity | PurchaseReceipt |
| delivery_slice | S3 |
| size_ok | yes |

## ЦЕЛЬ

Реализовать GET/POST `/api/purchases` с Zod-валидацией, созданием `InventoryLot` и записью в `audit_log`.

## CONSUMES

- WitnessDone/OUTPUT/specs/openapi-outline.md — POST/GET purchases
- WitnessDone/OUTPUT/specs/data-model.md — PurchaseReceipt, PurchaseItem, InventoryLot
- WitnessDone/OUTPUT/docs/adr/0003-fifo-recalc-strategy.md — backdating → recalc

## CONTEXT_PACK

| pack_id | P03 |
| pack_path | `OUTPUT/context/packs/P03.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. Route Handler **actor**: POST принимает `receivedAt`, `items[{ productId, quantity, unitCost }]`, optional `documentNumber`, `comment`.
2. В Prisma `$transaction`: создать receipt, items, для каждой строки — lot с `quantityInitial=quantityRemaining=quantity`, `unitCost`, `receivedAt`.
3. Если `receivedAt` раньше существующих продаж товара — вызвать `recalculateProductFromDate` для затронутых productId.
4. Записать `AuditLog` action `PURCHASE_CREATED` с payload id документа.
5. GET — список с пагинацией/query `page`, include items и lots summary; ошибки JSON envelope из openapi-outline.

## INVARIANTS

1. POST всегда создаёт лот 1:1 на каждую строку поступления.
2. `unitCost` и количества > 0; иначе 400 VALIDATION_ERROR.
3. Несуществующий `productId` → 400/404 по политике единая 400 с details.
4. Backdating триггерит пересчёт без ручного вызова клиентом.
5. GET не мутирует данные; сортировка по `receivedAt desc`.
6. Все write в одной транзакции БД.

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A04.1 | валидный product | POST purchase 2 шт @ 500 | 201, lot qty=2 |
| A04.2 | после A04.1 | GET /api/purchases | документ в списке с items |
| A04.3 | quantity 0 | POST | 400 validation |
| A04.4 | unknown productId | POST | 400 с code |
| A04.5 | продажи после даты | POST backdated receipt | recalc вызван, FIFO консистентен |
| A04.6 | успешный POST | audit_log | запись PURCHASE_CREATED |

## FIT_CHECKS

| app_contracts | GET /api/purchases, POST /api/purchases |
| depends_done | D03 |
| pre_ci | required |

## VERIFICATION_TAX

| level | L2 |
| evidence | OUTPUT/evidence/D04.json |
| review | supports |

## PRODUCES

- package.json
- package-lock.json
- src/app/api/purchases/route.ts
- src/lib/validation/purchases.ts
- src/infrastructure/repositories/purchaseRepository.ts
- src/infrastructure/audit/auditLog.ts

Тесты:

- tests/api/purchases.test.ts — A04.1–A04.6

## НЕ ТРОГАТЬ

- /api/sales (D05)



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

- [ ] `sp-verify --d D04 --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

Остановись после PRODUCES + **pre_ci verify**. Не начинай D05.

# === КОНЕЦ ===