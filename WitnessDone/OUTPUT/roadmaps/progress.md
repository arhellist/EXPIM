# Progress — EXPIM

> Канон статусов: `not_started`, `in_progress`, `needs_rework`, `blocked`, `done`  
> Сплиты D08a/b и D10a/b отражены одной строкой D08 / D10 до отдельных id в progress-lib.

| D | Статус | Примечание |
|---|--------|------------|
| D01 | done | scaffold — evidence/D01.json |
| D02 | done | prisma+seed — evidence/D02.json (DEC-002 L2) |
| D03 | done | domain FIFO — evidence/D03.json |
| D04 | done | purchases API — evidence/D04.json |
| D05 | done | sales API — evidence/D05.json |
| D06 | done | dashboard/reports API — evidence/D06.json |
| D07 | done | UI shell — evidence/D07.json |
| D08 | done | UI D08a+D08b — evidence/D08.json (+ D08a, D08b) |
| D09 | done | dashboard UI — evidence/D09.json |
| D10 | done | integrations D10a+D10b — evidence/D10.json (+ D10a, D10b) |
| D11 | done | SQL, README, CI — evidence/D11.json |

## Brownfield changes (вне таблицы D — иначе ломается progress-lib)

- **evidence-rollup-d08-d10** — завершён; `evidence/CHANGE-evidence-rollup-d08-d10.json` (архив).
- **playwright-product-smoke** — Playwright e2e; `CHANGE-playwright-product-smoke.json`, `RELEASE-product-smoke.json`.
- **sales-returns-p1** — UC11 возвраты; `CHANGE-sales-returns-p1.json`.
- **release-hygiene** — health API, doctor; `CHANGE-release-hygiene.json`.