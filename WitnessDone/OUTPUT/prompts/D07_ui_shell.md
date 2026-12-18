# === DEV PROMPT: D07_ui_shell ===

РОЛЬ: frontend

GATE: none

ЗАВИСИТ ОТ: D01

## SIZE_BUDGET

| surfaces | ui |
| produces_count | 5 |
| entity | — |
| delivery_slice | S8 |
| size_ok | yes |

## ЦЕЛЬ

Собрать оболочку EXPIM: sidebar 260px, topbar-фильтры периода/МП, токены dark UI и маршруты-заглушки под все экраны §9b.

## CONSUMES

- WitnessDone/OUTPUT/docs/design-notes.md — токены, компоненты, gaps
- WitnessDone/INPUT/TECH_SPEC.md — §9b маршруты
- WitnessDone/INPUT/design/design.html — референс layout

## CONTEXT_PACK

| pack_id | P04 |
| pack_path | `OUTPUT/context/packs/P04.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. Перенести CSS-переменные из design-notes в `globals.css` + Tailwind theme extend (цвета cyan/magenta/lime).
2. Компоненты `AppSidebar`, `AppTopbar` (pills период, Все/Ozon/WB) — состояние фильтров в React context `FiltersProvider`.
3. `src/app/(app)/layout.tsx` — grid sidebar+main; шрифты Google: Space Grotesk, Inter, JetBrains Mono.
4. Создать пустые страницы-маршруты: `/`, `/reports`, `/purchases`, `/sales`, `/inventory`, `/integrations` с заголовками.
5. Mobile: скрытый sidebar + hamburger по design-notes gaps.

## INVARIANTS

1. Sidebar width 260px на desktop.
2. Бренд EXPIM в sidebar без подмены на generic SaaS.
3. Все страницы наследуют один layout и фильтры topbar.
4. Токены `--color-bg-0` и акценты совпадают с design-notes.
5. Русский UI; формат денег — хелпер в `src/lib/format` (₽).
6. Нет TanStack Query данных бизнеса на этом шаге (только shell).

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A07.1 | dev server | открыть `/` | sidebar+topbar видны |
| A07.2 | viewport desktop | layout | sidebar ~260px |
| A07.3 | клик pill WB | FiltersProvider | marketplace=WB |
| A07.4 | mobile width | меню | hamburger открывает nav |
| A07.5 | routes | navigate all sections | 200 без ошибок layout |

## FIT_CHECKS

| module | LIBRARY crud-table (adapt) |
| app_contracts | none |
| depends_done | D01 |
| eco_invariants | design-tokens |
| pre_ci | required |

## VERIFICATION_TAX

| level | L1 |
| evidence | OUTPUT/evidence/D07.json |

## PRODUCES

- package.json
- package-lock.json
- vitest.config.ts
- tailwind.config.ts
- src/app/layout.tsx
- src/app/globals.css
- src/lib/format.ts
- src/components/layout/AppSidebar.tsx
- src/components/layout/AppTopbar.tsx
- src/components/layout/FiltersProvider.tsx
- src/app/(app)/layout.tsx
- src/app/(app)/**/page.tsx
- src/components/layout/StubSection.tsx

Тесты:

- tests/ui/shell.test.tsx — A07.1–A07.5 (Vitest + RTL)

## НЕ ТРОГАТЬ

- API routes
- Наполнение страниц данными (D08+)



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

- [ ] `sp-verify --d D07 --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

# === КОНЕЦ ===