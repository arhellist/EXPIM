# Proposal: sales-returns-p1 — Возвраты (sync + отчёты + UI P1)

> Статус: accepted  
> Автор: alex@expim.local  
> Дата: 2025-12-18  
> Intake: 20261218-1951-prodolzhay  
> Затрагиваемые домены: [inventory, reporting, integrations]  

## 1. Контекст и проблема

В схеме Prisma есть `Return` и типы `RETURN_*` в `FinancialTransaction`, но **нет сервиса**, mock-sync **игнорирует** `returns[]`, отчёты/KPI **не уменьшают** выручку и COGS при возврате. USER STORY **11 (P1)** в TECH_SPEC не закрыта.

## 2. Предлагаемое решение

Доменное восстановление FIFO (обратный разворот consumptions), `createReturn`, обработка строк в `syncMarketplace`, корректировка KPI через финансовые записи возврата, **GET/POST `/api/returns`**, страница **`/returns`** (список + краткая форма).

## 3. Обоснование

Без возвратов искажаются P&L и остатки; sync-bundle уже несёт `returns` в моках.

## 4. Затрагиваемые домены

- `inventory`: восстановление лотов, возврат COGS  
- `reporting`: учёт `RETURN_*` в периоде  
- `integrations`: идемпотентный import возвратов  

## 5. Риски и обратная совместимость

**compatible** — seed без возвратов, оракулы §12 не меняются. Новые поля/эндпоинты additive.

## 6. Что не делаем

- Полный wizard корректировок, отдельный FT-рефакторинг всех отчётов под только FT.  
- Реальные API Ozon/WB.

## 7. Альтернативы

- Только sync без UI — отклонено (backlog «UI возвратов P1»).

## 8. Трассировка

- ADDED: **Учёт возврата в FIFO и отчётах** (inventory), **Импорт возвратов из mock-sync** (integrations), **Список и создание возврата API/UI** (reporting/inventory).