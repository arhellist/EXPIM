# test-plan D03 — чеклист приёмки

> Сверка с `OUTPUT/prompts/D03_domain_fifo.md` §ACCEPTANCE.

| ID | Фраза | Тест | Статус |
|----|-------|------|--------|
| A03.1 | лоты А 800+1000, продажа 2 шт → COGS 1800 | `tests/fifo.test.ts` | covered |
| A03.2 | после A03.1 продажа 1 шт А → COGS 1000 | `tests/fifo.test.ts` | covered |
| A03.3 | лоты Б, продажа 2 шт → COGS 1200 | `tests/fifo.test.ts` | covered |
| A03.4 | остаток 1, продажа 5 → InsufficientStockError | `tests/fifo.test.ts` | covered |
| A03.5 | seed-набор aggregate 01–07.12 оракулы §12 | `tests/finance-seed-oracles.test.ts` | covered |
| A03.6 | backdating → recalculate без дублей | `tests/recalc.test.ts` | covered |
| A03.7 | пустые продажи → маржа 0% без NaN | `tests/finance-seed-oracles.test.ts` | covered |