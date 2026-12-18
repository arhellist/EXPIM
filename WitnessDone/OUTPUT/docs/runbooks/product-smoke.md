# Product smoke — EXPIM

> Сгенерировано Witness Done v1.37.0

## Когда

Перед pre_release; после деплоя staging (опционально).

## Сценарии (после реализации D)

| Фраза | Steps | Expect |
|-------|-------|--------|
| A06.1 | GET /api/dashboard?from=2025-12-01&to=2025-12-07 | revenue 6900 |
| A05.2 | POST /api/sales oversell | 409 |
| A10.1 | POST sync twice | no duplicate |

## Команда

`bash scripts/smoke/wave-api-smoke.sh`