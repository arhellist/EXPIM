# План модулей LIBRARY

> Сгенерировано Witness Done v1.37.0

| id | Вердикт | Зачем | SPEC | D |
|----|---------|-------|------|---|
| methodology-architecture | reference | слои | LIBRARY/methodology-architecture/SPEC.md | все |
| logging-pino | skip | internal, console ok | — | — |
| crud-table | adapt | паттерн таблиц | LIBRARY/crud-table/SPEC.md | D07,D08 |
| auth-jwt | skip | OUT OF SCOPE | — | — |
| rate-limiting | skip | — | — | — |
| caching-redis | skip | — | — | — |
| admin-panel | skip | — | — | — |

## Отличия adapt

**crud-table:** React tables + TanStack Table вместо generic npm; фильтры из topbar.