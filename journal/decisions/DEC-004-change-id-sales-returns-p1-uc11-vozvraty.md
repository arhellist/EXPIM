# DEC-004 — change id sales-returns-p1: UC11 возвраты

| Поле | Значение |
|------|----------|
| Дата | 2026-12-18 |
| Intake | 20261218-1951-prodolzhay |
| Статус | принято |
| ADR | — |
| Заменяет | — |

**Контекст.** USER STORY 11 (P1): возвраты в схеме есть, но не в sync/отчётах/UI.

**Решение.** Change `sales-returns-p1`: `createReturn`, sync `returns[]`, `/api/returns`, `/returns`.

**Альтернативы.** Только sync — отклонено (backlog UI P1).

**Чем подтверждено.** `CHANGE-sales-returns-p1.json` (`tax_pass: true`), тесты `P1.1–P1.4`, 84 vitest green.