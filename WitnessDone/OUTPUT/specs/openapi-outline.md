# OpenAPI outline v1

> Сгенерировано Witness Done v1.37.0

Auth: optional `X-Internal-Token`.

Error envelope: `{ "error": { "code": string, "message": string, "details"?: object } }`

| Method | Path | Request | Response |
|--------|------|---------|----------|
| GET | /api/dashboard | query from, to, marketplace? | KPI, charts data |
| GET | /api/purchases | query page? | PurchaseReceipt[] |
| POST | /api/purchases | items[{productId, qty, unitCost}], receivedAt | 201 receipt |
| GET | /api/sales | | Sale[] |
| POST | /api/sales | marketplace, soldAt, items[] | 201 or 409 INSUFFICIENT_STOCK |
| GET | /api/products | | Product + mappings |
| GET | /api/inventory | | products + lots |
| GET | /api/reports/products | from, to, marketplace? | rows |
| GET | /api/reports/marketplaces | from, to | rows |
| GET | /api/operations/{type}/{id}/details | | drill-down |
| POST | /api/integrations/{marketplace}/sync | | job summary |
| GET | /api/integrations/jobs | | jobs[] |

Codes: 400 validation, 401 auth, 409 business rule, 500 internal.