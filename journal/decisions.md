# Журнал решений проекта EXPIM — управленческая аналитика

> Append-only: принятое не редактируется, `DEC-###` не переиспользуются.
> Одна запись — один файл в `decisions/`; этот файл собирается командой `sp journal --index`.
> Канон: `catalogs/intake-and-decisions.md`.

Журнал **коммитится**: `journal/` — источник правды о том, почему сделано именно так. Решения,
оставшиеся только на машине автора, для проекта не существуют.

## Оглавление

| ID | Решение | Дата | Статус | Intake |
|----|---------|------|--------|--------|
| DEC-001 | D02 GATE: пользователь продолжил — human confirm; даты seed Europe/Moscow mid… | 2026-12-18 | принято | — |
| DEC-002 | D02: VERIFICATION_TAX L2 вместо L3 — seed/DB без внешнего HTTP-контура; runti… | 2026-12-18 | принято | — |
| DEC-003 | change id playwright-product-smoke: intake 20261218-1938, Playwright одна сес… | 2026-12-18 | принято | 20261218-1938-prodolzhay |
| DEC-004 | change id sales-returns-p1: UC11 возвраты | 2026-12-18 | принято | 20261218-1951-prodolzhay |
| DEC-005 | change id release-hygiene: progress.md, DEC-001/002, GET /api/health | 2026-12-18 | принято | 20261218-2004-prodolzhay |
| DEC-006 | evidence-reseal-pre-release | 2026-12-18 | принято | 20261218-2008-prodolzhay |
| DEC-007 | BOOKKEEPING += WitnessDone/OUTPUT/ | 2026-12-18 | принято | 20261218-2200-prodolzhay |
| DEC-008 | BOOKKEEPING sp-tools; sp review для сплит-id | 2026-12-18 | принято | 20261218-2200-prodolzhay |
| DEC-009 | depends_done для сплитов Dxxa/b | 2026-12-18 | принято | 20261218-2200-prodolzhay |
| DEC-010 | Сводные акты и pre_release | 2026-12-18 | принято | 20261218-2320-prodolzhay |
| DEC-012 | Веха brownfield: релизный контур закрыт | 2026-12-19 | принято | 20261219-1319-prodolzhay |
| DEC-013 | UI таблиц и README по тестовому заданию | 2026-12-19 | принято | 20261219-1410-ok-po-dizaynu-v-navpaneli-ne-dolzhno-byt |
| DEC-014 | Правдоподобный демо-каталог и UX остатков | 2026-12-19 | принято | 20261219-1644-ochen-slabo-sdelany-testovye-tovary-tova |
| DEC-015 | Таблицы, select, масштаб seed, мгновенная навигация | 2026-12-19 | принято | 20261219-1712-tablicy-centrovka-vertikalnye-linii-sele |
| DEC-016 | UI приводим строго к WitnessDone/INPUT/design/design.html: expim-design.css к… | 2026-12-19 | принято | 20261219-1756-dizayn-sayta-voobsche-ne-sovpadaet-s-inp |
| DEC-017 | Тесты: migrate один раз за прогон; перед каждым DB-файлом только npm run seed… | 2026-12-19 | принято | 20261219-1800-uskor-testy-kak-mozhno-bystree |
| DEC-018 | DEC-018: расширить seed demo-активностью (ноя–дек), recalc после seed; оракул… | 2026-12-19 | принято | — |
