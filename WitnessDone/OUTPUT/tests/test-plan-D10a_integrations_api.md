# test-plan D10a — чеклист приёмки

> Сверка с `OUTPUT/prompts/D10a_integrations_api.md` §ACCEPTANCE.

| ID | Фраза | Тест | Статус |
|----|-------|------|--------|
| A10.1 | POST sync ozon → job COMPLETED, raw saved | `tests/api/integrations-sync.test.ts` | covered |
| A10.2 | повтор sync → sale count unchanged | `tests/api/integrations-sync.test.ts` | covered |
| A10.3 | POST sync wb upsert | `tests/api/integrations-sync.test.ts` | covered |
| A10.4 | invalid marketplace → 400 | `tests/api/integrations-sync.test.ts` | covered |
| A10.5 | GET jobs после sync | `tests/api/integrations-sync.test.ts` | covered |
| A10.6 | broken mock → job FAILED | `tests/api/integrations-sync.test.ts` | covered |
| A10.7 | new external id → sale + fifo | `tests/api/integrations-sync.test.ts` | covered |