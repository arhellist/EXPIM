# test-plan D06 — чеклист приёмки

> Сверка с `OUTPUT/prompts/D06_dashboard_reports_api.md` §ACCEPTANCE.

| ID | Фраза | Тест | Статус |
|----|-------|------|--------|
| A06.1 | seed GET dashboard all MP 01–07.12 оракулы | `tests/api/dashboard-reports.test.ts` | covered |
| A06.2 | dashboard marketplace=OZON subset | `tests/api/dashboard-reports.test.ts` | covered |
| A06.3 | GET reports/products строки А/Б | `tests/api/dashboard-reports.test.ts` | covered |
| A06.4 | GET reports/marketplaces Ozon+WB | `tests/api/dashboard-reports.test.ts` | covered |
| A06.5 | GET inventory остаток 2800 | `tests/api/dashboard-reports.test.ts` | covered |
| A06.6 | operations/sale/:id drill-down fifo+ft | `tests/api/dashboard-reports.test.ts` | covered |
| A06.7 | from>to → 400 | `tests/api/dashboard-reports.test.ts` | covered |
| A06.8 | GET products mappings OZON-A-001 | `tests/api/dashboard-reports.test.ts` | covered |