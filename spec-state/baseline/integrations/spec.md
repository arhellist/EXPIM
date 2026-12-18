# Domain Spec: Integrations

Границы: mock-синхронизация Ozon/WB, персист `MarketplaceRawPayload`, журнал `MarketplaceSyncJob`, upsert продаж/расходов через сервисы домена продаж. Без HTTP к реальным МП.

### Requirement: Mock sync с сохранением raw payload

Система MUST при `POST /api/integrations/{ozon|wb}/sync` сохранить сырой JSON, создать job и обработать mock-файлы из `mocks/ozon/` или `mocks/wb/`.
Компонент SHALL переводить job в `COMPLETED` при успехе и `FAILED` при ошибке адаптера, сохраняя payload.

#### Scenario: happy path
- GIVEN валидный `mocks/ozon/sync.json` с новым `externalSaleId`
- WHEN POST `/api/integrations/ozon/sync`
- THEN MUST появиться `MarketplaceRawPayload` со статусом `PROCESSED` и job `COMPLETED` со stats

#### Scenario: negative / boundary
- GIVEN битый JSON (файл `broken.json` / `EXPIM_MOCK_SYNC_FILE`)
- WHEN POST sync Ozon
- THEN job MUST быть `FAILED`, количество продаж MUST не увеличиться относительно снимка до вызова

### Requirement: Идемпотентность повторного sync

Система MUST не создавать вторую продажу с тем же `marketplace + externalSaleId` при повторном sync с тем же mock.
Расходы MUST дедуплицироваться по стабильному внешнему ключу (маркер `ext:<externalExpenseId>` в `description`).

#### Scenario: happy path
- GIVEN первая синхронизация уже импортировала `mock-ozon-sync-001`
- WHEN повторный POST `/api/integrations/ozon/sync` с тем же файлом
- THEN счётчик продаж с этим `externalSaleId` MUST остаться равным 1, stats MUST отражать `salesSkipped`

#### Scenario: negative / boundary
- GIVEN mapping для `externalProductId` отсутствует в БД
- WHEN sync пытается импортировать продажу с неизвестным externalProductId
- THEN job MUST завершиться `FAILED` без частично созданных продаж в рамках этого job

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