# === DEV PROMPT: D01_scaffold ===

РОЛЬ: platform

GATE: none

> L3 money / quotas / ledger / payments → **обязательно** `human confirm before coding` (см. `catalogs/verification-tax.md`).

ЗАВИСИТ ОТ: —

## SIZE_BUDGET

> Канон: `catalogs/completeness-policy.md`. Если любой лимит нарушен — **не кодировать**: вернуть фабрику к сплиту.

| Поле | Значение |
|------|----------|
| surfaces | tooling |
| produces_count | 6 |
| entity | — |
| delivery_slice | S1 |
| split_group | none |
| split_from | none |
| size_ok | yes |

## ЦЕЛЬ

Инициализировать каркас Next.js 14 App Router в PROJECT_ROOT со структурой §15 TECH_SPEC и Docker Compose для PostgreSQL.

## CONSUMES

- WitnessDone/INPUT/TECH_SPEC.md — §3 стек, §15 структура репозитория
- WitnessDone/OUTPUT/tooling/verify-commands.md — целевые команды local/CI
- WitnessDone/OUTPUT/docs/adr/0001-stack-nextjs-prisma.md — слои модульного монолита

## CONTEXT_PACK

> Канон: `catalogs/context-rag.md`. Тела specs не копировать — только pack.

| Поле | Значение |
|------|----------|
| pack_id | P05 |
| pack_path | `OUTPUT/context/packs/P05.md` |
| retrieve_query | none |
| max_chunks | ≤12 |
| validation_ok | yes (обязательно до кода) |

## HOW (алгоритм)

> Канон v1.10. **What+How**: пошагово, не «сделай X». L0/docs-only: одна строка `N/A — <причина>`.

1. Исполнитель (**platform**) создаёт Next.js App Router проект в **PROJECT_ROOT** (родитель каталога `WitnessDone/`), путь подтверждает `node WitnessDone/SEED/sp-tools/sp.mjs status --root .`.
2. Добавить `docker-compose.yml`: сервис `db` PostgreSQL 15+, volume, порт по умолчанию; `DATABASE_URL` в `.env.example` указывает на compose-хост.
3. Создать каталоги §15: `src/app`, `src/components`, `src/domain`, `src/infrastructure`, `src/lib`, `queries`, `mocks/ozon`, `mocks/wb` — без доменной логики.
4. Настроить `tsconfig.json` (`strict: true`), Tailwind, ESLint; скрипты `dev`, `build`, `lint`, `test` в `package.json` (Vitest — минимальный конфиг, реальные тесты позже).
5. Минимальные `src/app/layout.tsx` и placeholder-страница; `README.md` — черновик шагов из `OUTPUT/tooling/cicd-and-environments.md`.

## INVARIANTS

> 5–12 буллетов. Нарушение = баг. Не дублировать весь ТЗ.

1. В `src/` только TypeScript; `strict` включён.
2. Секреты не коммитятся; только `.env.example`.
3. Код продукта не создаётся внутри `WitnessDone/INPUT` или `WitnessDone/OUTPUT`.
4. `npm run build` завершается успешно на каркасе без Prisma-схемы (схема — D02).
5. Docker Compose поднимает БД одной командой без ручной установки Postgres.
6. Пустые слои `src/domain` и `src/infrastructure` существуют до D03.

## ACCEPTANCE

> Тесты **обязаны** покрыть эти сценарии (не «функция вызвалась»). ID: `A01.k`.  
> L2/L3: **6–12** кейсов. L1: ≥3.

| ID | Given | When | Then |
|----|-------|------|------|
| A01.1 | чистый каркас после D01 | `npm run build` | exit code 0 |
| A01.2 | Docker доступен | `docker compose up -d db` | сервис db running/healthy |
| A01.3 | tsconfig.json | проверка опций | `strict: true` |
| A01.4 | дерево репозитория | список каталогов | есть `src/domain`, `src/infrastructure`, `mocks/ozon` |
| A01.5 | package.json | чтение scripts | присутствуют `dev`, `build`, `lint`, `test` |

В evidence `fit.acceptance_ids` + `fit.ops_checked` перечислить все `A01.*`.

```ts
it('A01.3 — strict TypeScript', () => {
  // @acceptance A01.3
  expect(readTsStrict()).toBe(true);
});
```

## FIT_CHECKS

| Поле | Значение |
|------|----------|
| module | LIBRARY methodology-architecture (reference) |
| conflicts_ref | none |
| conflicts_applied | none |
| app_contracts | none |
| runtime_trace_required | no |
| invariants_skip | |
| depends_done | — |
| eco_invariants | no-secrets |
| acceptance_ops | |
| verification_contract_ref | none |
| pre_ci | required |
| pre_release | skip |

## VERIFICATION_TAX

| Поле | Значение |
|------|----------|
| level | L1 |
| verify_cmd | `sp-verify --d D01 --gate pre_ci` |
| evidence | `OUTPUT/evidence/D01.json` |
| done_forbidden_unless | `tax_pass=true`, `fit.acceptance_ids` покрывает все `A01.*`, `fit.acceptance_binding.ok=true` |
| review | опционален до связанных L2 |

## MUTATION_TARGET

| Поле | Значение |
|------|----------|
| threshold | 0.6 |
| scope | package.json, tsconfig.json, docker-compose.yml |
| equivalent_policy | `require_test_plan_ref` |

## PROPERTIES

| ID | Инвариант / property | Тест |
|----|----------------------|------|
| — | N/A — property-слой не требуется на L1 каркаса | — |

## PRODUCES

- package.json — зависимости Next 14+, Tailwind, Vitest, скрипты
- package-lock.json — lockfile
- tsconfig.json — strict
- docker-compose.yml — Postgres 15+
- .env.example — `DATABASE_URL`, заглушки токена
- README.md — черновик запуска
- .gitignore
- next-env.d.ts
- *.config.mjs — next, postcss
- *.config.ts — tailwind, vitest
- src/** — app, domain, infrastructure, components, lib (каркас §15)
- mocks/**
- queries/**
- .eslintrc.js — baseline ESLint (шаг 08)
- eslint-plugin-local-rules/**

Тесты:

- tests/smoke/scaffold.test.ts — A01.1–A01.5

## НЕ ТРОГАТЬ

- prisma/schema.prisma (D02)
- src/domain/** (D03)
- WitnessDone/**

## PRE-CHECK (выполнить до начала кода)

- [ ] CONSUMES существуют; `size_ok: yes`; pack P05 `validation_ok: yes`
- [ ] `depends_done` пуст — первый шаг runtime

## ОГРАНИЧЕНИЯ

- Стек: Node 20+, Next.js 14+ App Router, Tailwind (`catalogs/typing-and-tests.md`).
- Без plain JS в `src/`; без секретов в git.
- NFR: один внутренний пользователь; без внешних API.
- CONFLICTS: none.
- Дизайн-токены — D07.

## ТРЕБУЕМЫЙ ФОРМАТ ВЫВОДА

- Рабочий код/конфиг в PRODUCES; автотесты с `A01.*`; обновить `OUTPUT/roadmaps/progress.md`.

## ЧЕКЛИСТ ПОСЛЕ ГЕНЕРАЦИИ

- [ ] `sp-verify --d D01 --gate pre_ci` → `tax_pass: true`
- [ ] `proof_debt` пуст

## STOP

Остановись после PRODUCES + **pre_ci verify**. Не начинай D02.
Обнови `OUTPUT/roadmaps/progress.md`.

### Нельзя упростить / отложить (негатив)

- Не выкидывать кейсы ACCEPTANCE «чтобы быстрее зелёный CI».
- Не ставить `done` без `fit.acceptance_ids`.

# === КОНЕЦ ===