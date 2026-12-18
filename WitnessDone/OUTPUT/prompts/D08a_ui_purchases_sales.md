# === DEV PROMPT: D08a_ui_purchases_sales ===

РОЛЬ: frontend

GATE: none

ЗАВИСИТ ОТ: D04, D05, D07

## SIZE_BUDGET

| surfaces | ui |
| produces_count | 4 |
| entity | — |
| delivery_slice | S3,S4 |
| size_ok | yes |

## ЦЕЛЬ

Страницы `/purchases` и `/sales` со списками, формами создания и TanStack Query к API D04/D05.

## CONSUMES

- WitnessDone/OUTPUT/docs/design-notes.md — таблицы, forms, `.detail-panel` patterns
- WitnessDone/OUTPUT/specs/openapi-outline.md — purchases/sales shapes
- WitnessDone/INPUT/TECH_SPEC.md — сценарии 3–5 §4

## CONTEXT_PACK

| pack_id | P04 |
| pack_path | `OUTPUT/context/packs/P04.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. `/purchases`: таблица receipt из GET; форма POST (дата, строки товар/кол-во/цена); invalidate query on success.
2. `/sales`: таблица продаж; форма с marketplace, датой, строками; preview ожидаемого COGS (read-only estimate from client calc или GET helper).
3. Ошибки API — toast/inline с `error.code`; 409 stock — понятное сообщение на русском.
4. Использовать фильтры topbar периода для списка where API supports query (или client filter by date).

## INVARIANTS

1. Все мутации через TanStack Query `useMutation` + zod на форме.
2. Денежные поля моноширинным шрифтом (JetBrains Mono).
3. После успешного POST список обновляется без полного reload.
4. Не хранить `INTERNAL_API_TOKEN` в client bundle.
5. UI русский; валидация количества > 0.

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A08.1 | API up | open /purchases | таблица seed receipts |
| A08.2 | форма purchase | submit valid | документ в списке |
| A08.3 | форма sale low stock | submit | сообщение 409 |
| A08.4 | successful sale | list /sales | новая строка |
| A08.5 | invalid qty | submit purchase | блокировка сабмита |

## FIT_CHECKS

| app_contracts | GET/POST /api/purchases, GET/POST /api/sales (via UI integration test) |
| depends_done | D04, D05, D07 |

## VERIFICATION_TAX

| level | L1 |

## PRODUCES

- package.json
- package-lock.json
- src/app/(app)/layout.tsx
- src/components/providers/QueryProvider.tsx
- src/lib/api/client.ts
- src/lib/api/purchases.ts
- src/lib/api/sales.ts
- src/lib/api/products.ts
- src/app/(app)/purchases/page.tsx
- src/app/(app)/sales/page.tsx
- src/components/purchases/PurchaseForm.tsx
- src/components/sales/SaleForm.tsx

Тесты:

- tests/ui/purchases-sales.test.tsx — A08.2, A08.3, A08.5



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

- [ ] `sp-verify --d D08a --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

# === КОНЕЦ ===