# DEC-007 — BOOKKEEPING += WitnessDone/OUTPUT/

| Поле | Значение |
|------|----------|
| Дата | 2026-12-18 |
| Intake | 20261218-2200-prodolzhay |
| Статус | принято |
| ADR | — |
| Заменяет | — |

**Контекст.** При `FACTORY_PATH=WitnessDone/` в корне EXPIM перепечать evidence D01–D11 по `--base HEAD` давала `proof_debt` на каждый файл `WitnessDone/OUTPUT/evidence/*.json`: префикс bookkeeping знал только `OUTPUT/`, а акты лежат под `WitnessDone/OUTPUT/`.

**Решение.** В `evidence-lib.mjs` добавить `WitnessDone/OUTPUT/` в `BOOKKEEPING_PREFIXES` (DEC-006 уточнён).

**Альтернативы.** Симлинк `OUTPUT` → `WitnessDone/OUTPUT` — отвергнуто (хрупко в CI). Перенос фабрики в корень — вне brownfield.

**Чем подтверждено.** Успешный пакетный reseal D01–D09; `scripts/reseal-d-evidence.mjs` на HEAD после патча.