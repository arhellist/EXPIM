## MODIFIED Requirements

### Requirement: Aggregate evidence для сплит-шагов D08 и D10

Система MUST хранить сводный акт `evidence/D08.json`, если в `progress.md` строка **D08** имеет статус `done` и шаг реализован сплитами **D08a** и **D08b**.
Компонент SHALL устанавливать `tax_pass: true` только если все акты из `aggregate_of` имеют `tax_pass: true`.
Сводный акт MUST иметь `commands_skipped: false`, если каждый сплит из `aggregate_of` снят с полным `pre_ci` (`commands_skipped: false`).

#### Scenario: happy path
- GIVEN `D08a.json` и `D08b.json` с `tax_pass: true`, `commands_skipped: false` и строка D08 = done
- WHEN создаётся сводный `D08.json` с `aggregate_of: ["D08a","D08b"]`
- THEN `sp-verify --gate pre_release` MUST не отклонять D08 как «акт без команд»

#### Scenario: negative / boundary
- GIVEN один из сплитов с `commands_skipped: true`
- WHEN печатается сводный `D08.json`
- THEN сводный акт MUST сохранять `commands_skipped: true` или `tax_pass: false`

### Requirement: Сводный акт D10 для интеграций

Система MUST хранить `evidence/D10.json` при `done` для строки D10 со сплитами **D10a** (API) и **D10b** (UI).
Пайплайн evidence-sync SHALL принимать пару progress ↔ `D10.json` без сиротских актов.
Для уровня L2 сводный `D10.review.json` MUST совпадать с `produces_digest` акта `D10.json`.

#### Scenario: happy path
- GIVEN D10a и D10b с `tax_pass: true` и полным pre_ci
- WHEN перепечатывается `D10.json` и `sp review D10`
- THEN `sp-verify --gate pre_release` MUST не выдавать review digest mismatch для D10

#### Scenario: negative / boundary
- GIVEN отсутствует `D10a.json`
- WHEN проверяется готовность rollup D10
- THEN операция MUST завершиться ошибкой валидации, без фиктивного `tax_pass: true`