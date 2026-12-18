# Tasks: evidence-rollup-d08-d10

> Статус: in_progress

## 1. Подготовка
- [x] 1.1 proposal + дельта platform — Aggregate evidence для сплит-шагов D08 и D10
  - Acceptance: `sp-verify --change evidence-rollup-d08-d10 --gate change` без ошибок дельты.

## 2. Реализация
- [x] 2.1 Печать `D08.json` из D08a+D08b — Aggregate evidence для сплит-шагов D08 и D10
  - Acceptance: файл есть, `tax_pass: true`, `aggregate_of` задан.
- [x] 2.2 Печать `D10.json` из D10a+D10b — Сводный акт D10 для интеграций
  - Acceptance: файл есть, `tax_pass: true`.

## 3. Верификация
- [x] 3.1 `sp-verify --gate evidence-sync` — Сводный акт D10 для интеграций
  - Acceptance: `tax_pass: true`.
- [x] 3.2 `sp doctor` / status — Aggregate evidence
  - Acceptance: нет D08/D10 в done без evidence.

## 4. Архивация
- [x] 4.1 Слить platform ADDED в baseline + archive change — R05
  - Acceptance: `spec-state/archive/evidence-rollup-d08-d10/`.