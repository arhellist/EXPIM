# === DEV PROMPT: D08b_ui_inventory ===

РОЛЬ: frontend

GATE: none

ЗАВИСИТ ОТ: D06, D07

## SIZE_BUDGET

| surfaces | ui |
| produces_count | 3 |
| entity | InventoryLot |
| delivery_slice | S6 |
| size_ok | yes |

## ЦЕЛЬ

Страница `/inventory` с остатками по товарам и раскрытием партий FIFO из GET `/api/inventory`.

## CONSUMES

- WitnessDone/OUTPUT/docs/design-notes.md — таблица inventory
- WitnessDone/OUTPUT/specs/domain-rules.md — стоимость остатков 2800
- WitnessDone/INPUT/TECH_SPEC.md — сценарий 6 §4

## CONTEXT_PACK

| pack_id | P04 |
| pack_path | `OUTPUT/context/packs/P04.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. Загрузить inventory через TanStack Query; KPI строка «Стоимость остатков» суммирует ответ API.
2. Таблица: товар, qty total, стоимость; expand row → nested lots (receivedAt, qtyRemaining, unitCost).
3. Числа форматировать ₽ ru-RU; sticky header таблицы.

## INVARIANTS

1. Данные только из API (без client-side FIFO recompute).
2. Seed oracle 2800 отображается на seed без ручных правок.
3. Сортировка лотов в UI совпадает с FIFO порядком (receivedAt, id).
4. Русские подписи колонок.
5. Loading/error states не ломают layout shell.

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A08.6 | seed | open /inventory | Товар А 1 шт, Б 3 шт |
| A08.7 | seed | total value label | 2 800 ₽ |
| A08.8 | expand lot | click row | видны receivedAt и unitCost |
| A08.9 | API error | simulate 500 | сообщение об ошибке |

## FIT_CHECKS

| app_contracts | GET /api/inventory |
| depends_done | D06, D07 |

## VERIFICATION_TAX

| level | L1 |

## PRODUCES

- src/app/(app)/inventory/page.tsx
- src/components/inventory/InventoryTable.tsx
- src/lib/api/inventory.ts

Тесты:

- tests/ui/inventory.test.tsx — A08.6, A08.7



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

- [ ] `sp-verify --d D08b --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

# === КОНЕЦ ===