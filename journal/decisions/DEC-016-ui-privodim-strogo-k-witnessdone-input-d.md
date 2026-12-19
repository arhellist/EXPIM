# DEC-016 — UI приводим строго к WitnessDone/INPUT/design/design.html: expim-design.css к…

| Поле | Значение |
|------|----------|
| Дата | 2026-12-19 |
| Intake | 20261219-1756-dizayn-sayta-voobsche-ne-sovpadaet-s-inp |
| Статус | принято |
| ADR | — |
| Заменяет | — |

**Контекст.** Реализованный UI собирался из разрозненных Tailwind-классов и не повторял визуальный эталон `WitnessDone/INPUT/design/design.html` (фон, sidebar, KPI, карточки, таблицы).

**Решение.** UI приводим строго к WitnessDone/INPUT/design/design.html: expim-design.css как единый слой, shell (ambient, sidebar, topbar), card/kpi/table-wrap на экранах; при конфликте с DEC-013 эталон INPUT важнее.

**Альтернативы.** Оставить «generic dark SaaS» и только подкрасить токены — отвергнуто: явное требование ТЗ §9b и жалоба на несоответствие макету.

**Чем подтверждено.** `npm run test -- tests/ui` (25/25); визуальная сверка: открыть `design.html` и `npm run dev` параллельно.
