# DEC-010 — Сводные акты и pre_release

| Поле | Значение |
|------|----------|
| Дата | 2026-12-18 |
| Intake | 20261218-2320-prodolzhay |
| Статус | принято |
| ADR | — |
| Заменяет | — |

**Контекст.** `pre_release` отклонял D08/D10 с `commands_skipped: true` у rollup-актов, хотя сплиты прошли полный `pre_ci`.

**Решение.** `seal-aggregate-evidence.mjs` наследует `commands_skipped` от сплитов; в `verifyPreRelease` rollup с `aggregate_of` допускается, если все сплиты `tax_pass` и без skip.

**Альтернативы.** Полный `sp-verify` для несуществующих промптов D08/D10 — отвергнуто.

**Чем подтверждено.** Change `pre-release-evidence`, коммит `1c528d3`.