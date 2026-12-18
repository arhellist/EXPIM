# Модули системы

> Сгенерировано Witness Done v1.37.0

| Модуль | Ответственность | Данные | Зависит от | Контракт |
|--------|-----------------|--------|------------|----------|
| products | SKU, маппинг МП | Product, Mapping | — | REST /api/products |
| purchases | Поступления, создание лотов | PurchaseReceipt, Item, Lot | products | /api/purchases |
| inventory | Остатки, FIFO consume | InventoryLot, FifoConsumption | purchases, sales | /api/inventory, domain API |
| sales | Продажи | Sale, SaleItem | products, inventory | /api/sales |
| finance | Журнал, агрегаты, отчёты | FinancialTransaction | sales, purchases, expenses | /api/dashboard, /api/reports/* |
| integrations | Mock sync | RawPayload, SyncJob | sales, finance | /api/integrations/* |
| audit | Журнал пересчётов | AuditLog | все write | internal |