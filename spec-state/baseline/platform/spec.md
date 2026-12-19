# Domain Spec: Platform

Границы: артефакты Witness Done (evidence, progress), без влияния на runtime EXPIM.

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

### Requirement: Playwright product smoke (одна сессия)

Репозиторий MUST предоставлять исполняемый Playwright-сценарий в **одной** браузерной сессии, который проходит ключевой UI-контур: загрузка дашборда с KPI и страница интеграций с mock-синхронизацией Ozon.  
Скрипт product-smoke SHALL вызывать этот сценарий при наличии `DATABASE_URL` и печатать акт `RELEASE-product-smoke.json` после успешного прогона.

#### Scenario: happy path
- GIVEN PostgreSQL с применёнными миграциями и seed, `SKIP_API_AUTH=true`, `next dev` доступен через webServer Playwright
- WHEN выполняется `npm run test:e2e` (файл product-smoke)
- THEN пользователь видит KPI «Выручка» на `/` и сообщение «Синхронизация завершена» после клика «Синхронизировать» на `/integrations`

#### Scenario: negative / boundary
- GIVEN `DATABASE_URL` не задан
- WHEN запускается product-smoke / Playwright
- THEN прогон MUST завершиться с ненулевым кодом и понятным сообщением (не silent `exit 0`)

### Requirement: Health check API

Приложение MUST отвечать `GET /api/health` кодом **200** и JSON `{ "ok": true }` без аутентификации для smoke и CI.

#### Scenario: happy path
- GIVEN приложение запущено
- WHEN GET `/api/health`
- THEN статус **200** и тело содержит `ok: true`

#### Scenario: negative / boundary
- GIVEN запрос не на `/api/health`
- WHEN GET `/api/does-not-exist`
- THEN это не заменяет health и MUST не считаться прохождением smoke health-step