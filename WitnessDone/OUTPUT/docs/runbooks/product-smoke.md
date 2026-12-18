# Product smoke — EXPIM

> Сгенерировано Witness Done v1.37.0 · дополнено change playwright-product-smoke

## Когда

Перед `pre_release`; в CI после migrate/seed.

## Предусловия

- `DATABASE_URL` указывает на БД с `prisma migrate deploy` и `npm run seed`
- `SKIP_API_AUTH=true` (dev contour для браузерного UI без `X-Internal-Token`)
- Chromium: `npx playwright install chromium`

## Сценарии (Playwright, одна сессия)

| Метка | Steps | Expect |
|-------|-------|--------|
| A06.1 UI | GET `/`, дождаться KPI | текст «Выручка», блок операций |
| A10.1 UI | `/integrations`, sync Ozon | «Синхронизация завершена» |

API-оракулы A06.1 / A10.1 по-прежнему в Vitest (`tests/api/*`).

## Команды

```bash
export DATABASE_URL=postgresql://...
export SKIP_API_AUTH=true
npm run db:migrate && npm run seed
npm run test:e2e
# или акт Witness Done:
bash scripts/smoke/product-smoke.sh
node WitnessDone/SEED/sp-tools/sp-verify.mjs --gate product-smoke --root .
```