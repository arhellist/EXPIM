# Proposal: playwright-product-smoke — Playwright product smoke (одна сессия)

> Статус: accepted  
> Автор: alex@expim.local  
> Дата: 2025-12-18  
> Intake: 20261218-1938-prodolzhay  
> Затрагиваемые домены: [platform]  

## 1. Контекст и проблема

После D01–D11 покрытие acceptance в основном **Vitest** (API/UI RTL). Гейт `pre_release` требует **исполненный** product-smoke (`RELEASE-product-smoke.json` снят с `--skip-commands`).  
Скрипт `scripts/smoke/product-smoke.sh` при отсутствии поднятого приложения завершается с `exit 0` (SKIP) и не проверяет UI. В TECH_SPEC и `improvement-backlog.md` зафиксирован **один Playwright smoke** как опциональный, но желательный контур перед релизом.

## 2. Предлагаемое решение

Добавить `@playwright/test`, конфиг с `webServer` (`next dev` + `SKIP_API_AUTH=true`), спеку **`tests/e2e/product-smoke.spec.ts`** в **одной браузерной сессии** (серийный сценарий: дашборд → интеграции → mock sync). Подключить прогон к `npm run test:e2e` и к `product-smoke.sh` для печати актуального `RELEASE-product-smoke.json`.

## 3. Обоснование и цели

- Закрыть контур 3 (product-smoke) для brownfield без дублирования всей матрицы Axx.
- Дать CI возможность гонять один e2e после migrate/seed.

## 4. Затрагиваемые домены и контракты

- Домен `platform`: runbook product-smoke, evidence `RELEASE-product-smoke.json`, CI contour.

## 5. Риски и обратная совместимость (Backwards Compatibility)

**compatible** — существующие Vitest-тесты и curl-smoke не удаляются. Playwright требует Chromium и БД; без `DATABASE_URL` e2e не запускается (явная ошибка, не silent skip).

## 6. Что не делаем (Non-goals)

- Полный e2e-матрица по всем Axx.
- UI возвратов P1, pino logging.
- Смена политики auth в production (только dev contour для e2e).

## 7. Альтернативы

- Только curl `wave-api-smoke.sh` — отклонено: не проверяет shell UI и React Query.
- Playwright против `next start` без токена в браузере — отклонено: API 401 без заголовка.

## 8. Трассировка на требования

- ADDED: **Playwright product smoke (одна сессия)** (`specs/platform.md`).
- Метки контура: A06.1 (UI дашборд), A10.1 (UI sync Ozon) — дополняют существующие API/RTL тесты.