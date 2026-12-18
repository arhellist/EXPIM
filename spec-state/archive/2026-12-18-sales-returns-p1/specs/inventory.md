# Delta: inventory

## ADDED Requirements

### Requirement: Учёт возврата в FIFO и отчётах

Система MUST при возврате части или всей строки продажи восстанавливать `quantityRemaining` исходных лотов в обратном порядке FIFO-потреблений и создавать `FinancialTransaction` типов `RETURN_REVENUE` и `RETURN_COGS` на дату `returnedAt`.
Компонент SHALL уменьшать выручку и COGS отчёта за период пропорционально возвращённому количеству.

#### Scenario: happy path
- GIVEN продажа 2 шт Товара А с COGS 1 800 ₽ и одной строкой `SaleItem`
- WHEN оформляется возврат 1 шт на сумму 1 500 ₽
- THEN COGS возврата MUST быть 900 ₽, остаток лота MUST увеличиться на 1 шт, KPI периода MUST уменьшить выручку на 1 500 ₽

#### Scenario: negative / boundary
- GIVEN по строке уже возвращено количество, равное проданному
- WHEN POST возврата с дополнительным quantity
- THEN ответ MUST быть **409** `RETURN_EXCEEDS_SOLD` без изменения остатков

## MODIFIED Requirements

_(нет)_

## REMOVED Requirements

_(нет)_