# Delta Spec: evidence-rollup-d08-d10 — platform

> Домен: `platform`  
> Baseline: (новый домен, только ADDED)

## ADDED Requirements

### Requirement: Aggregate evidence для сплит-шагов D08 и D10

Система MUST хранить сводный акт `evidence/D08.json`, если в `progress.md` строка **D08** имеет статус `done` и шаг реализован сплитами **D08a** и **D08b**.
Компонент SHALL устанавливать `tax_pass: true` только если все акты из `aggregate_of` имеют `tax_pass: true`.

#### Scenario: happy path
- GIVEN `D08a.json` и `D08b.json` с `tax_pass: true` и строка D08 = done
- WHEN создаётся сводный `D08.json` с `aggregate_of: ["D08a","D08b"]`
- THEN `sp doctor` MUST не показывать D08 в «done без evidence»

#### Scenario: negative / boundary
- GIVEN один из сплитов без `tax_pass: true`
- WHEN попытка печати сводного `D08.json`
- THEN сводный акт MUST иметь `tax_pass: false` или MUST не публиковаться

### Requirement: Сводный акт D10 для интеграций

Система MUST хранить `evidence/D10.json` при `done` для строки D10 со сплитами **D10a** (API) и **D10b** (UI).
Пайплайн evidence-sync SHALL принимать пару progress ↔ `D10.json` без сиротских актов.

#### Scenario: happy path
- GIVEN D10a и D10b с `tax_pass: true`
- WHEN печатается `D10.json` с объединёнными `acceptance_ids` A10.1–A10.11
- THEN `sp-verify --gate evidence-sync` MUST завершаться с `tax_pass: true`

#### Scenario: negative / boundary
- GIVEN отсутствует `D10a.json`
- WHEN проверяется готовность rollup D10
- THEN операция MUST завершиться ошибкой валидации, без фиктивного `tax_pass: true`

## MODIFIED Requirements

## REMOVED Requirements