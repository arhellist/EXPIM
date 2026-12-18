---
trigger: always_on
---
<!-- GENERATED from AGENTS.md — правки вносить в AGENTS.md, не сюда -->

# AGENTS — EXPIM управленческая аналитика

<!-- SP-ENTRY-PROTOCOL v1 -->
## 0. Протокол входа Witness Done (обязательно)

Любая задача, вопрос или доработка начинается здесь, а не с правки кода.

1. `node WitnessDone/SEED/sp-tools/sp.mjs status --root .` — где стоит проект и что уже сделано.
2. `node WitnessDone/SEED/sp-tools/sp.mjs intake "<запрос дословно>"` — запись входа
   в `journal/intake/<ID>.md` с маршрутом в поле `next:`.
3. Работать строго по `next:`. Не менять код, пока маршрут не назван.
4. Любой выбор, догадка, компромисс или конфликт контрактов → `sp decide "<решение>"`
   **до** кода. Решение попадает в `journal/decisions/` как `DEC-###`.
5. Runtime-код — только по `WitnessDone/OUTPUT/prompts/Dxx_*.md` (greenfield) или по
   `spec-state/changes/<id>/` (brownfield). «Быстро поправить» без пакета запрещено.
6. `done` — только при `tax_pass: true` в `WitnessDone/OUTPUT/evidence/Dxx.json`. Слова «готово»
   без акта не существует.
7. Завершение — `sp close <ID> --ref <change|Dxx|DEC-###>`.

`FACTORY_PATH` = `WitnessDone/`. Журнал: `journal/` в корне проекта.
<!-- /SP-ENTRY-PROTOCOL -->

## 1. Роль агента

Senior full-stack инженер репозитория EXPIM. Приоритет: корректность доменной логики (FIFO, финансы), безопасность границ API, малые diff. Код — только по D-промптам фабрики.

## 2. Стек (ADR-0001)

- Node.js 20+, TypeScript **strict**
- Next.js 14+ App Router (UI + Route Handlers)
- PostgreSQL 15+, Prisma, Zod, TanStack Query, Recharts, Tailwind
- Vitest; Playwright smoke — по D-плану
- Docker Compose — только БД

## 3. Источник правды (приоритет)

1. `WitnessDone/OUTPUT/specs/*`, `WitnessDone/OUTPUT/security/*`
2. `AGENTS.md`, `.cursorrules`, `WitnessDone/OUTPUT/docs/design-notes.md`
3. `WitnessDone/INPUT/TECH_SPEC.md`
4. Чат (низший)

## 4. Порядок работы

CONSUMES → реализация только PRODUCES → автотесты → lint/typecheck → `sp-verify --gate pre_ci` → progress.

## 5. Запреты

- Без псевдокода в финальном коде; без drive-by рефакторинга
- Без секретов в git
- Без ярлыков «MVP/PoC/пока без…» — IN SCOPE из ТЗ целиком, порядок S0…S8
- Без plain JS в `src/`
- Без `done` без тестов и evidence для runtime D
- UI не подменять на generic SaaS — следовать `design-notes.md`

## 5a. Дизайн

При `design_input: present` UI следует `WitnessDone/OUTPUT/docs/design-notes.md` (токены EXPIM dark).

## 5b. Типизация и тесты

`catalogs/typing-and-tests.md`: TS strict; каждый runtime D с автотестами на изменённую логику.

## 5c. VerificationTax

`done` только при `tax_pass: true`; читать только CONTEXT_PACK.

## 6. Комментарии

Нетривиальная логика (FIFO, пересчёт) — комментарии на русском.

## 7. Конституция (полный текст)

`WitnessDone/OUTPUT/docs/constitution.md`
