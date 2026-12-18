# Контракт приёмки (фразы Axx.k)

> Сгенерировано Witness Done v1.37.0  
> Полные таблицы — в `OUTPUT/prompts/Dxx_*.md` и `OUTPUT/tests/test-plan-D*.md`

## P0 оракулы (DOMAIN)

| ID | Then |
|----|------|
| A03.1 | COGS Товар А 2 шт = 1800 |
| A03.2 | COGS Товар А 1 шт = 1000 |
| A03.3 | COGS Товар Б 2 шт = 1200 |
| A03.5 | KPI seed: 6900 / 4000 / 1290 / 1610 / 23.33% |
| A06.1 | GET /api/dashboard оракулы |
| A10.2 | повтор sync без дублей |

## API ops (app_contracts)

| Method | Path | D |
|--------|------|---|
| GET | /api/dashboard | D06 |
| POST | /api/sales | D05 |
| POST | /api/purchases | D04 |
| POST | /api/integrations/:mp/sync | D10a |