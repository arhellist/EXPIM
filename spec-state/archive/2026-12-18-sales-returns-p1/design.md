# Design: sales-returns-p1

## Файлы

| Файл | Изменение |
|------|-----------|
| `src/domain/fifo/restoreReturn.ts` | План обратного разворота consumptions |
| `src/domain/finance/aggregates.ts` | `buildReturnFinancialEntries` |
| `src/infrastructure/services/createReturn.ts` | Транзакция Return + FIFO + FT |
| `src/infrastructure/marketplace/syncMarketplace.ts` | Цикл `bundle.returns`, stats |
| `src/infrastructure/marketplace/types.ts` | `returnsCreated/Skipped` в stats |
| `src/infrastructure/queries/reporting.ts` | Учёт RETURN_* в KPI |
| `src/app/api/returns/route.ts` | GET, POST |
| `src/lib/validation/returns.ts` | Zod |
| `src/app/(app)/returns/page.tsx` | Таблица + форма |
| `src/components/layout/AppSidebar.tsx` | Пункт «Возвраты» |
| `prisma/schema.prisma` | `idempotencyKey` на Return |
| `tests/` | domain, API, sync, UI smoke |

## Идемпотентность sync

`idempotencyKey = sync:RETURN:{marketplace}:{externalReturnId}` unique на `Return`.

## Отчёты

KPI: сумма `REVENUE` − `RETURN_REVENUE`, `COGS` − `RETURN_COGS` по `occurredAt` в периоде (seed без возвратов — без изменения оракулов).