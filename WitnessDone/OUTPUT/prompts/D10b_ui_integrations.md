# === DEV PROMPT: D10b_ui_integrations ===

РОЛЬ: frontend

GATE: none

ЗАВИСИТ ОТ: D10a, D07

## SIZE_BUDGET

| surfaces | ui |
| produces_count | 3 |
| entity | — |
| delivery_slice | S7 |
| size_ok | yes |

## ЦЕЛЬ

Страница `/integrations` с кнопками sync Ozon/WB, журналом jobs и таблицей raw payload по ТЗ §9.

## CONSUMES

- WitnessDone/OUTPUT/docs/design-notes.md — integration-card
- WitnessDone/INPUT/TECH_SPEC.md — §9 gaps raw payload table
- WitnessDone/OUTPUT/specs/openapi-outline.md — sync + jobs

## CONTEXT_PACK

| pack_id | P04 |
| pack_path | `OUTPUT/context/packs/P04.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. Карточки Ozon/WB с кнопкой «Синхронизировать» → POST sync; показать toast + обновить jobs.
2. Таблица jobs: id, МП, status, started/finished, stats summary.
3. Таблица raw payload: id, МП, status, receivedAt, action «Просмотр JSON» (modal).
4. Polling или invalidate queries после sync.

## INVARIANTS

1. Не отображать секреты; JSON — только бизнес-поля mock.
2. Кнопки disabled во время in-flight mutation.
3. Русские статусы job (человекочитаемый mapping).
4. UI соответствует integration-card стилю design-notes.
5. Ошибки sync показывают code/message API.

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A10.8 | page load | /integrations | кнопки Ozon+WB |
| A10.9 | click sync Ozon | mutation ok | job появился в таблице |
| A10.10 | completed job | view payload | JSON modal |
| A10.11 | sync error | failed job | статус FAILED виден |

## FIT_CHECKS

| app_contracts | POST /api/integrations/{marketplace}/sync, GET /api/integrations/jobs |
| depends_done | D10a, D07 |

## VERIFICATION_TAX

| level | L1 |

## PRODUCES

- src/app/(app)/integrations/page.tsx
- src/components/integrations/SyncCards.tsx
- src/components/integrations/JobsTable.tsx

Тесты:

- tests/ui/integrations.test.tsx — A10.8, A10.9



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

- [ ] `sp-verify --d D10b --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

# === КОНЕЦ ===