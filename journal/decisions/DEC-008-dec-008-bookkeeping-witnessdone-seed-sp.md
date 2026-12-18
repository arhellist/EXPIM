# DEC-008 — BOOKKEEPING sp-tools; sp review для сплит-id

| Поле | Значение |
|------|----------|
| Дата | 2026-12-18 |
| Intake | 20261218-2200-prodolzhay |
| Статус | принято |
| ADR | — |
| Заменяет | — |

**Контекст.** `sp review D10a` поднимал id в `D10A` и не находил `evidence/D10A.json`. Патч `sp.mjs` попадал в `proof_debt` при verify D10a, т.к. SEED не был bookkeeping.

**Решение.** `BOOKKEEPING_PREFIXES` += `WitnessDone/SEED/sp-tools/`; в `cmdReview` — `evidenceActId()` (D10a, не D10A).

**Альтернативы.** Ручное редактирование `D10a.review.json` без правки CLI — отвергнуто (повторяемость reseal).

**Чем подтверждено.** `sp review D10a` + `sp-verify --d D10a --gate pre_ci` → `tax_pass: true`; коммит `c2b6dcb`.