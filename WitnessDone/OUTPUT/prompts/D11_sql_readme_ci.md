# === DEV PROMPT: D11_sql_readme_ci ===

РОЛЬ: platform

GATE: none

ЗАВИСИТ ОТ: D06, D10a, D01

## SIZE_BUDGET

| surfaces | tooling |
| produces_count | 5 |
| entity | — |
| delivery_slice | S5,S7 |
| size_ok | yes |

## ЦЕЛЬ

Добавить SQL-отчёт `queries/reports.sql`, завершить README запуска/архитектуры, middleware `X-Internal-Token` и GitHub Actions CI по tooling-спекам.

## CONSUMES

- WitnessDone/INPUT/TECH_SPEC.md — §9c CI, §12 SQL отчёт, queries/reports.sql
- WitnessDone/OUTPUT/docs/adr/0002-auth-internal-token.md — middleware policy
- WitnessDone/OUTPUT/tooling/cicd-and-environments.md — pipeline
- WitnessDone/OUTPUT/tooling/verify-commands.md — шаги pre_ci

## CONTEXT_PACK

| pack_id | P05 |
| pack_path | `OUTPUT/context/packs/P05.md` |
| validation_ok | yes |

## HOW (алгоритм)

1. `queries/reports.sql`: прибыль и маржа по товарам и МП за параметризованный период (`:from`, `:to`) — согласовать с `financial_transactions` и domain-rules.
2. README: docker → migrate → seed → dev; архитектура слоёв; переменные `.env`; `SKIP_API_AUTH` в development; оракулы §12 для самопроверки.
3. Middleware Next.js на `/api/*`: проверка `X-Internal-Token` vs `INTERNAL_API_TOKEN`; bypass при `NODE_ENV=development` && `SKIP_API_AUTH=true` (ADR-0002).
4. `.github/workflows/ci.yml`: lint, test, build; job с Postgres service + `prisma migrate deploy` + seed + test (по cicd-and-environments).
5. Документировать ручной запуск SQL (psql или npm script) без секретов.

## INVARIANTS

1. SQL-отчёт воспроизводим на seed и согласован с API reports (допуск округления 0.01).
2. CI не пушит секреты; токены из env GitHub secrets или заглушки.
3. Middleware не ломает local dev с документированным bypass.
4. README — русский, команды копируемые.
5. Workflow падает при красных тестах/lint.
6. Не добавлять staging/production deploy в v1.

## ACCEPTANCE

| ID | Given | When | Then |
|----|-------|------|------|
| A11.1 | seed DB | run reports.sql 01–07.12 | строки по товарам/МП с маржой |
| A11.2 | no token prod-like | GET /api/dashboard | 401 |
| A11.3 | SKIP_API_AUTH dev | GET /api/dashboard | 200 |
| A11.4 | README steps | follower copy-paste | успешный local run |
| A11.5 | push CI | workflow | lint+test+build green |
| A11.6 | SQL vs API | compare totals | расхождение ≤ 0.01 на seed |
| A11.7 | invalid token | API request | 401 envelope |

## FIT_CHECKS

| app_contracts | GET /api/dashboard (auth), METHOD auth middleware |
| depends_done | D06, D10a, D01 |
| eco_invariants | no-secrets |
| pre_ci | required |
| pre_release | skip |

## VERIFICATION_TAX

| level | L2 |
| review | supports |

## PRODUCES

- queries/reports.sql
- README.md — финальная версия
- about.txt — формулировка тестового задания (демо)
- src/middleware.ts
- .github/workflows/ci.yml
- scripts/run-reports-sql.ts — dev helper execute SQL
- scripts/runtime-up-app.sh — подъём dev для `--gate runtime`
- scripts/runtime-down.sh — teardown runtime-контура

Тесты:

- tests/platform/auth-middleware.test.ts — A11.2, A11.3, A11.7
- tests/platform/reports-sql.test.ts — A11.1, A11.6

## НЕ ТРОГАТЬ

- Доменная логика FIFO (только потребление)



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

- [ ] `sp-verify --d D11 --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст; все `Axx.*` зелёные

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

## STOP

# === КОНЕЦ ===