# Capacity notes

> Сгенерировано Witness Done v1.37.0

Assumption: 1 пользователь, до 50k строк операций за 12 мес.

| Таблица | Оценка строк | Горячие запросы |
|---------|--------------|-----------------|
| financial_transactions | до 20k | aggregate by occurredAt |
| inventory_lots | <1k | by productId |
| sales | <10k | soldAt filter |

Партиционирование не требуется в v1. Индексы по ТЗ data-model.