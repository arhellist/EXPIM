# CI/CD и окружения

> Сгенерировано Witness Done v1.37.0

| Окружение | Назначение | Deploy |
|-----------|------------|--------|
| local | dev + приёмка EXPIM | docker compose db + npm run dev |
| ci | lint + test | GitHub Actions on push |
| staging | optional | manual |
| production | не требуется EXPIM | — |

Порядок: migrate → seed (ci fixture) → test → build.