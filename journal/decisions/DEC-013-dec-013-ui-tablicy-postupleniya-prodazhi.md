# DEC-013 — UI таблиц и README по тестовому заданию

| Поле | Значение |
|------|----------|
| Дата | 2026-12-19 |
| Intake | 20261219-1410-ok-po-dizaynu-v-navpaneli-ne-dolzhno-byt |
| Статус | принято |
| ADR | — |
| Заменяет | — |

**Контекст.** Таблицы поступлений/продаж не совпадали с `about.txt`; не было страницы расходов; nav с левым accent-border.

**Решение.** Построчные таблицы ТЗ; `/expenses` + `GET /api/expenses`; nav `box-border`; README — Mermaid и обоснование; seed +3 товара; интеграции без показа UNAUTHORIZED как «подключения».

**Альтернативы.** Отдельная миграция Expense — не нужна, pivot по `ExpenseType`.

**Чем подтверждено.** `tests/api/expenses-table.test.ts`, `tests/ui/purchases-sales.test.tsx`, `npm test`.