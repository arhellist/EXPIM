# Delta: platform — playwright-product-smoke

Базовый домен: `spec-state/baseline/platform/spec.md`

## ADDED Requirements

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

## MODIFIED Requirements

_(нет)_

## REMOVED Requirements

_(нет)_