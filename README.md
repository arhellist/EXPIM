# EXPIM

Управленческая аналитика (FIFO, маркетплейсы). Спецификация: `WitnessDone/INPUT/TECH_SPEC.md`.

## Локальный запуск

1. `docker compose up -d db` (PostgreSQL на порту **5433** — см. `.env.example`)
2. `cp .env.example .env`
3. `npm ci` && `npx prisma migrate deploy` && `npm run seed`
4. `npm run dev` → http://localhost:3000

Даты seed и отчётов: **Europe/Moscow** (см. `prisma/seed.ts`).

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