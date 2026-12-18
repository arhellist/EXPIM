# Модель данных

> Сгенерировано Witness Done v1.37.0  
> ORM: Prisma, PostgreSQL 15+

## Enums

- `Marketplace`: OZON, WB
- `ExpenseType`: COMMISSION, LOGISTICS, ADVERTISING, OTHER
- `FinancialTransactionType`: REVENUE, COGS, EXPENSE, RETURN_REVENUE, RETURN_COGS
- `ProductStatus`: ACTIVE, ARCHIVED

## Сущности (кратко)

См. TECH_SPEC §5. Денежные поля `Decimal(14,2)`, qty `Int`.

### Индексы (обязательные)

- InventoryLot: (productId, receivedAt, id)
- Sale: (soldAt, marketplace), unique(idempotencyKey), unique(marketplace, externalSaleId) where not null
- Expense: (occurredAt, marketplace, productId)
- FinancialTransaction: (occurredAt, type), (productId), (marketplace)

### Каскады

- Delete Sale → cascade SaleItems → cascade FifoConsumption (или запрет delete; MVP: soft запрет удаления продаж с FT)
- PurchaseItem 1:1 InventoryLot

## Миграции

Prisma migrate dev; expand-only в прототипе.

## Audit

AuditLog append-only на пересчёты и крупные write.