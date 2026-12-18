# DEC-005 — change id release-hygiene: progress.md, DEC-001/002, GET /api/health

| Поле | Значение |
|------|----------|
| Дата | 2026-12-18 |
| Intake | 20261218-2004-prodolzhay |
| Статус | принято |
| ADR | — |
| Заменяет | — |

**Контекст.** `sp doctor --strict` падал на brownfield-таблице в `progress.md`, пустых DEC-001/002 и отсутствии `/api/health`.

**Решение.** Change `release-hygiene`: список changes вне D-таблицы, заполнить DEC-001/002, `GET /api/health`, тест A-health.1.

**Альтернативы.** Префиксы `D12` для changes — отклонено (ломает семантику D-прогресса). Менять progress-lib — вне scope.

**Чем подтверждено.** `CHANGE-release-hygiene.json` (`tax_pass: true`), `tests/platform/health.test.ts`, doctor без ошибок progress/DEC-001/002.