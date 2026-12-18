# EXPIM

Управленческая аналитика (FIFO, маркетплейсы). Спецификация: `WitnessDone/INPUT/TECH_SPEC.md`.

## Локальный запуск

1. `docker compose up -d db`
2. `cp .env.example .env` (после D02 — миграции и seed)
3. `npm ci`
4. `npm run dev` → http://localhost:3000

## Проверки

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Полный контур: `WitnessDone/OUTPUT/tooling/verify-commands.md`.

## CI

GitHub Actions: `.github/workflows/ci.yml` (lint, test, build).