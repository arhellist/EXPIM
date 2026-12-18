# Tasks: playwright-product-smoke

> Статус: in_progress

## 1. Подготовка
- [x] 1.1 proposal + дельта + design — Playwright product smoke (одна сессия)
  - Acceptance: `sp-verify --change playwright-product-smoke --gate change` PASS.

## 2. Реализация
- [x] 2.1 Зависимости и `playwright.config.ts` — Playwright product smoke (одна сессия)
  - Acceptance: `npx playwright test --list` находит product-smoke.
- [x] 2.2 `tests/e2e/product-smoke.spec.ts` (одна сессия) — A06.1 / A10.1 UI contour
  - Acceptance: сценарий happy path из дельты воспроизводим.
- [x] 2.3 `product-smoke.sh`, runbook, CI — Playwright product smoke (одна сессия)
  - Acceptance: negative: без DATABASE_URL exit ≠ 0.

## 3. Верификация
- [x] 3.1 `npm run lint`, `typecheck`, `test`, `test:e2e` — Playwright product smoke (одна сессия)
  - Acceptance: все зелёные при поднятой БД.
- [x] 3.2 `sp-verify --gate product-smoke` — Playwright product smoke (одна сессия)
  - Acceptance: `RELEASE-product-smoke.json` `tax_pass: true`, `commands_skipped: false`.

## 4. Архивация
- [x] 4.1 baseline platform + archive — R05
  - Acceptance: `--gate change` closed, intake закрыт.