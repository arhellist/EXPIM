# Design: evidence-rollup-d08-d10

## Изменения данных

- Новые файлы: `WitnessDone/OUTPUT/evidence/D08.json`, `WitnessDone/OUTPUT/evidence/D10.json`.
- Поле `aggregate_of: string[]` — список дочерних актов.
- `fit.acceptance_ids` — объединение ID из дочерних актов (сортировка).
- `fit.produces` — объединение PRODUCES без дублей.
- `commands_skipped: true` на сводном акте (повторный полный pre_ci не гоняется).

## Скрипт

Одноразовый helper (в рамках change): Node-скрипт с `seal()` из `evidence-lib.mjs` для печати актов с корректным `evidence_hash`.

## Проверки

1. `node WitnessDone/SEED/sp-tools/sp-verify.mjs --gate evidence-sync`
2. `node WitnessDone/SEED/sp-tools/sp.mjs status` — «done без evidence: нет»

## Обратная совместимость

Продуктовый код, API и `spec-state/baseline` доменов auth/inventory/reporting/integrations **не меняются** на этапе Apply (кроме будущего ARCHIVE baseline platform при R05).