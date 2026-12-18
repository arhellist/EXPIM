# Delta: integrations

## ADDED Requirements

### Requirement: Импорт возвратов из mock-sync

Mock-sync MUST обрабатывать массив `returns` в bundle после продаж с идемпотентностью по `externalReturnId` (или эквивалентному ключу sync).
Повторный sync SHALL не создавать второй `Return` для той же внешней ссылки.

#### Scenario: happy path
- GIVEN в `mocks/.../sync.json` есть `returns` с `externalReturnId` на существующую продажу
- WHEN POST `/api/integrations/ozon/sync`
- THEN запись `Return` MUST появиться, `stats.returnsCreated` ≥ 1

#### Scenario: negative / boundary
- GIVEN возврат ссылается на несуществующий `externalSaleId`
- WHEN sync обрабатывает bundle
- THEN job MUST завершиться `FAILED` с кодом ошибки, без частичного возврата

## MODIFIED Requirements

_(нет)_

## REMOVED Requirements

_(нет)_