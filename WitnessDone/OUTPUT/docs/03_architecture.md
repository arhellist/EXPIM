# Архитектура v1 — EXPIM

> Сгенерировано Witness Done v1.37.0

## Выбор стека

Next.js full-stack modular monolith (ADR-0001). PostgreSQL + Prisma. См. TECH_SPEC §3.

## Контекст и стиль

Один deployable: Next.js app + Postgres. Доменные модули в `src/domain` и `src/infrastructure`; UI в `src/app` и `src/components`. Синхронная обработка в HTTP-запросах и транзакциях БД; без Kafka/Redis в v1.

## C4 — контекст

Система **EXPIM Analytics** обслуживает внутреннего пользователя (руководитель); внешние системы — только **mock** Ozon/WB JSON.

## Контейнеры

```mermaid
flowchart TB
  User[Руководитель Browser]
  App[Next.js App Router]
  PG[(PostgreSQL)]
  Mocks[mocks ozon wb JSON]

  User --> App
  App --> PG
  App --> Mocks
```

## Модули (логические)

```mermaid
flowchart LR
  UI[App UI] --> API[Route Handlers]
  API --> Products
  API --> Purchases
  API --> Sales
  API --> Inventory
  API --> Finance
  API --> Integrations
  Products --> PG
  Purchases --> Inventory
  Sales --> Inventory
  Sales --> Finance
  Integrations --> Sales
  Integrations --> Finance
  Finance --> PG
```

## Sequence — продажа с FIFO

```mermaid
sequenceDiagram
  participant UI
  participant API as POST /api/sales
  participant SaleSvc
  participant Fifo as FifoService
  participant DB as Prisma tx

  UI->>API: body zod validated
  API->>SaleSvc: createSale
  SaleSvc->>DB: begin
  SaleSvc->>Fifo: consumeLots
  Fifo-->>SaleSvc: consumptions or error
  SaleSvc->>DB: FT revenue COGS
  SaleSvc->>DB: commit
  API-->>UI: 201 or 409 insufficient stock
```

## Sequence — mock sync

```mermaid
sequenceDiagram
  participant UI
  participant Sync as IntegrationSync
  participant Adp as MockOzonAdapter
  participant DB

  UI->>Sync: POST sync
  Sync->>Adp: fetchSales...
  Adp-->>Sync: parsed DTOs
  Sync->>DB: raw payload + job
  Sync->>DB: upsert idempotent
  Sync->>DB: recalculate if backdate
```

## Границы модулей

| Модуль | Владеет | Публичный API |
|--------|---------|---------------|
| Products | Product, Mapping | getProducts, resolveByExternal |
| Purchases | Receipt, Item, Lot create | createReceipt |
| Inventory | Lot read, FIFO consume | getInventory, consumeFifo |
| Sales | Sale, Item | createSale |
| Finance | FT, aggregates | dashboard, reports |
| Integrations | Raw, Job, adapters | sync |

## Async / очереди

Нет в v1. Пересчёт FIFO inline в транзакции.

## Observability

Structured logs (optional pino). Метрики v1 не обязательны.

## Non-goals v1

Microservices, ClickHouse, outbox, real Ozon/WB API, multi-tenant.