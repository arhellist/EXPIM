# DEC-003 — change id playwright-product-smoke: intake 20261218-1938, Playwright одна сес…

| Поле | Значение |
|------|----------|
| Дата | 2026-12-18 |
| Intake | 20261218-1938-prodolzhay |
| Статус | принято |
| ADR | — |
| Заменяет | — |

**Контекст.** D01–D11 закрыты; `pre_release` требует исполняемый product-smoke. Curl-smoke не покрывает UI; в TECH_SPEC — один Playwright smoke.

**Решение.** Change `playwright-product-smoke`: e2e в одной сессии, webServer `next dev` + `SKIP_API_AUTH=true`.

**Альтернативы.** Только API smoke — отвергнуто (нет React Query/UI). `next start` без токена в браузере — 401 на API.

**Чем подтверждено.** `CHANGE-playwright-product-smoke.json` (`tax_pass: true`), `RELEASE-product-smoke.json`, `tests/e2e/product-smoke.spec.ts`.
