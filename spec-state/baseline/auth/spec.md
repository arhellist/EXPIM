# Domain Spec: Auth

Границы: защита Route Handlers `/api/*` без RBAC и JWT; единый внутренний токен (ADR-0002). UI same-origin в dev может работать с документированным bypass.

### Requirement: Проверка X-Internal-Token на API

Система MUST отклонять запросы к `/api/*` без корректного заголовка `X-Internal-Token`, когда bypass не активен.
Компонент SHALL возвращать JSON-конверт `{ error: { code, message } }` с кодом `UNAUTHORIZED` и HTTP **401**.

#### Scenario: happy path
- GIVEN в окружении задан `INTERNAL_API_TOKEN=secret` и bypass отключён
- WHEN клиент вызывает `GET /api/dashboard` с заголовком `X-Internal-Token: secret`
- THEN ответ MUST иметь статус **200** и тело дашборда

#### Scenario: negative / boundary
- GIVEN тот же production-подобный режим без bypass
- WHEN запрос к `/api/dashboard` приходит без заголовка или с неверным токеном
- THEN ответ MUST быть **401** с `error.code = UNAUTHORIZED` и без данных KPI в теле

### Requirement: Bypass в локальной разработке

Система MUST разрешать вызовы `/api/*` без токена только при `NODE_ENV=development` и `SKIP_API_AUTH=true` (документировано в README).
Компонент SHALL не отключать bypass в production-подобных окружениях по умолчанию.

#### Scenario: happy path
- GIVEN `NODE_ENV=development`, `SKIP_API_AUTH=true`, токен в env не проверяется
- WHEN UI на `localhost:3000` запрашивает `/api/dashboard` без заголовка
- THEN middleware MUST пропустить запрос к обработчику

#### Scenario: negative / boundary
- GIVEN `NODE_ENV=production`, `SKIP_API_AUTH=true` (ошибочная настройка)
- WHEN запрос без токена приходит на `/api/dashboard`
- THEN система MUST требовать токен и ответить **401**, не раскрывая значение ожидаемого секрета