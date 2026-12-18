# Журнал прогона

> Witness Done v1.37.0

| Шаг / волна | Дата | Заметка |
|-------------|------|---------|
| RESET | 2025-12-18 | Архив OUTPUT.archive-*; новый прогон с волны A |
| Волна A 00–04 | 2025-12-18 | bootstrap→data/api (восстановление+проверка артефактов) |
| Волна B 05–08 | 2025-12-18 | security, nfr, library, tooling полный пакет |
| Волна C 09 | 2025-12-18 | D01–D11 полные промпты, packs, test-plans |
| Волна C4 10 | 2025-12-18 | assembly READY_WITH_GAPS |
| 10b | 2025-12-18 | d-prompt-quality ✓, self-audit ✓, product-smoke ✓, PASS |
| D01–D11 (runtime) | 2025-12-18 | код продукта, evidence tax_pass по шагам |
| R01 | 2025-12-18 | spec-state/baseline (4 домена, 9 требований), baseline gate tax_pass |
| R02–R05 | 2025-12-18 | change evidence-rollup-d08-d10: D08/D10 aggregate acts, platform baseline, evidence-sync ✓ |
| R02–R05 | 2025-12-18 | change playwright-product-smoke: Playwright e2e, product-smoke tax_pass, CHANGE + baseline platform ✓ |
| R02–R05 | 2025-12-18 | change sales-returns-p1: FIFO return, API/UI, sync returns, CHANGE tax_pass ✓ |
| R02–R05 | 2025-12-18 | change release-hygiene: /api/health, progress+DEC journal, CHANGE tax_pass ✓ |