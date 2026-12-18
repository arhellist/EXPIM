# Domain Spec: Inventory

Границы: поступления, лоты FIFO, продажи, списание COGS, пересчёт при backdating. Источник правды — PostgreSQL + домен `src/domain/fifo`.

### Requirement: FIFO-списание при продаже

Система MUST списывать остатки по FIFO (ранний `receivedAt`, затем id лота) при создании продажи.
Компонент SHALL создавать записи `FifoConsumption` и уменьшать `quantityRemaining` лотов до нуля в пределах запрошенного количества.

#### Scenario: happy path
- GIVEN у товара SKU-A два лота: 1 шт по 800 ₽ и 3 шт по 1 000 ₽
- WHEN продаётся 2 шт товара А на Ozon
- THEN COGS MUST быть 1 800 ₽ и потребления MUST снять весь первый лот и 1 шт второго

#### Scenario: negative / boundary
- GIVEN суммарный остаток SKU-B меньше запрошенного количества
- WHEN POST `/api/sales` с количеством выше доступного
- THEN ответ MUST быть **409** с `INSUFFICIENT_STOCK` и продажа MUST не создаваться

### Requirement: Идемпотентность создания продажи

Система MUST не создавать дубликат продажи при повторе того же `idempotencyKey` или той же пары `marketplace + externalSaleId`.
Компонент SHALL возвращать существующую продажу со статусом **200** при повторном idempotent-запросе.

#### Scenario: happy path
- GIVEN продажа с `idempotencyKey=sync:OZON:ext-1` уже существует
- WHEN повторный POST `/api/sales` с тем же ключом
- THEN MUST вернуться та же sale без второго набора `SaleItem`

#### Scenario: negative / boundary
- GIVEN два разных тела с одним `idempotencyKey`, но разными позициями
- WHEN второй запрос отличается по составу items
- THEN система MUST вернуть существующую запись первого успешного вызова (контракт idempotency), не смешивая строки

### Requirement: Пересчёт при задней дате

Система MUST пересобирать FIFO и связанные финансовые записи для затронутого товара при продаже с `soldAt` раньше уже существующих продаж.
Сервис `recalculateProductFromDate` SHALL выполняться без дублей `FinancialTransaction`.

#### Scenario: happy path
- GIVEN есть продажа SKU-A от 2025-12-06 и вставляется продажа с датой 2025-12-05
- WHEN POST продажи проходит валидацию остатков
- THEN consumptions и COGS для обеих продаж MUST соответствовать хронологии FIFO

#### Scenario: negative / boundary
- GIVEN пересчёт не может восстановить остаток из-за нехватки лотов после backdating
- WHEN доменный пересчёт обнаруживает отрицательный остаток
- THEN операция MUST завершиться ошибкой бизнес-правил, без «тихого» отрицательного лота