# test-plan D05 — чеклист приёмки

> Сверка с `OUTPUT/prompts/D05_sales_api.md` §ACCEPTANCE.

| ID | Фраза | Тест | Статус |
|----|-------|------|--------|
| A05.1 | достаточный остаток POST sale → 201 + consumptions | `tests/api/sales.test.ts` | covered |
| A05.2 | остаток < qty → 409 INSUFFICIENT_STOCK | `tests/api/sales.test.ts` | covered |
| A05.3 | duplicate idempotencyKey без второй sale | `tests/api/sales.test.ts` | covered |
| A05.4 | invalid marketplace → 400 | `tests/api/sales.test.ts` | covered |
| A05.5 | после POST sale в GET /api/sales | `tests/api/sales.test.ts` | covered |
| A05.6 | REVENUE и COGS в financial_transactions | `tests/api/sales.test.ts` | covered |
| A05.7 | backdated soldAt → recalc fifo | `tests/api/sales.test.ts` | covered |