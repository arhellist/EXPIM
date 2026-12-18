# Индекс тест-планов EXPIM

| D | План | Уровень | Кейсов ACCEPTANCE |
|---|------|---------|-------------------|
| D03 | [test-plan-D03_domain_fifo.md](./test-plan-D03_domain_fifo.md) | L2 domain | 7 |
| D05 | [test-plan-D05_sales_api.md](./test-plan-D05_sales_api.md) | L2 API | 7 |
| D06 | [test-plan-D06_dashboard_reports_api.md](./test-plan-D06_dashboard_reports_api.md) | L2 API | 8 |
| D10a | [test-plan-D10a_integrations_api.md](./test-plan-D10a_integrations_api.md) | L2 API | 7 |

Промпты без отдельного test-plan на шаге 09: D01, D02, D04, D07–D09, D10b, D11 — кейсы перечислены только в `OUTPUT/prompts/Dxx_*.md` (L1 или покрытие через соседние планы).

Канон шаблона: `TEMPLATES/test-plan.md`. Гейт: `sp-verify --gate acceptance --d Dxx`.