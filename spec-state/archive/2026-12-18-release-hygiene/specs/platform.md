# Delta: platform

## ADDED Requirements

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

## MODIFIED Requirements

_(нет)_

## REMOVED Requirements

_(нет)_