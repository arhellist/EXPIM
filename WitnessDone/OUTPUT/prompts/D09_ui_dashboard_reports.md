# === DEV PROMPT: D09_ui_dashboard_reports ===

РОЛЬ: frontend

GATE: none

ЗАВИСИТ ОТ: D06, D07

## SIZE_BUDGET

| surfaces | ui |
| produces_count | 5 |
| entity | — |
| delivery_slice | S5 |
| size_ok | yes |

## ЦЕЛЬ

Дашборд `/` и отчёты `/reports` с KPI-карточками, Recharts, фильтрами topbar и drill-down панелью по API operations.

## CONSUMES

- WitnessDone/OUTPUT/docs/design-notes.md — KPI cards, Recharts colors, detail-panel
- WitnessDone/OUTPUT/specs/domain-rules.md — оракулы
- WitnessDone/INPUT/TECH_SPEC.md — KPI 1,4,5 §0

## CONTEXT_PACK

| pack_id | P04 |
| pack_path | `OUTPUT/context/packs/P04.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. `/`: query dashboard с фильтрами context; KPI cards (выручка, COGS, расходы, прибыль, маржа, остатки).
2. Графики Recharts: выручка/прибыль по дням; структура расходов; топ товаров; split по МП.
3. Таблица последних операций; клик → `DetailPanel` с `GET /api/operations/.../details`.
4. `/reports`: вкладки товары/маркетплейсы; таблицы из reports API; drill-down как на дашборде.
5. Синхронизировать marketplace/period фильтры с запросами (один источник FiltersProvider).

## INVARIANTS

1. KPI на seed 01–07.12 all MP = оракулы §12 в UI.
2. Фильтр Ozon меняет KPI согласованно с API A06.2.
3. Drill-down без отдельного fullscreen route (drawer/panel).
4. Цвета графиков: cyan/magenta/lime из токенов.
5. p95 загрузки дашборда на seed < 2с локально (измерение в тесте/ручной чеклист в evidence note).
6. Русские подписи осей и легенд.

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A09.1 | seed filters default week | open / | KPI 6900/4000/1290/1610/23.33% |
| A09.2 | pill Ozon | dashboard | KPI subset ≠ all |
| A09.3 | click operation row | panel open | fifo/details |
| A09.4 | /reports products | load | строки А/Б |
| A09.5 | change period | refetch | KPI обновились |
| A09.6 | reports marketplace tab | load | Ozon+WB rows |
| A09.7 | close panel | esc/close | panel hidden |

## FIT_CHECKS

| app_contracts | GET /api/dashboard, GET /api/reports/products, GET /api/reports/marketplaces, GET /api/operations/{type}/{id}/details |
| depends_done | D06, D07 |
| acceptance_ops | |

## VERIFICATION_TAX

| level | L2 |
| review | supports |

## PRODUCES

- package.json
- package-lock.json
- src/lib/api/dashboard.ts
- src/lib/api/reports.ts
- src/lib/api/operations.ts
- src/app/(app)/page.tsx
- src/app/(app)/reports/page.tsx
- src/components/dashboard/KpiGrid.tsx
- src/components/dashboard/Charts.tsx
- src/components/shared/DetailPanel.tsx

Тесты:

- tests/ui/dashboard-reports.test.tsx — A09.1–A09.7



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

- [ ] `sp-verify --d D09 --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

# === КОНЕЦ ===