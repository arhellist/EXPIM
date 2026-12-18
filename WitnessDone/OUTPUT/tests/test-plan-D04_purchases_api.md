# test-plan D04 — чеклист приёмки

| ID | Фраза | Тест | Статус |
|----|-------|------|--------|
| A04.1 | POST 2 шт @ 500 → lot qty=2 | `tests/api/purchases.test.ts` | covered |
| A04.2 | GET список с items | `tests/api/purchases.test.ts` | covered |
| A04.3 | quantity 0 → 400 | `tests/api/purchases.test.ts` | covered |
| A04.4 | unknown product → 400 code | `tests/api/purchases.test.ts` | covered |
| A04.5 | backdate → recalc FIFO | `tests/api/purchases.test.ts` | covered |
| A04.6 | audit PURCHASE_CREATED | `tests/api/purchases.test.ts` | covered |