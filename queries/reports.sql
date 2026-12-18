-- EXPIM: прибыль и маржа по товарам и маркетплейсам за период.
-- Параметры (подставляются scripts/run-reports-sql.ts): :from, :to — даты YYYY-MM-DD (календарные дни MSK).
-- Ручной запуск (пример):
--   psql "$DATABASE_URL" -v from="'2025-12-01'" -v to="'2025-12-07'" -f queries/reports.sql

-- EXPIM:PRODUCT_REPORT
WITH bounds AS (
  SELECT
    (:from::text || 'T00:00:00+03:00')::timestamptz AS t_from,
    (:to::text || 'T23:59:59.999+03:00')::timestamptz AS t_to
),
revenue AS (
  SELECT
    si."productId" AS product_id,
    SUM(si.quantity * si."unitPrice") AS revenue
  FROM "SaleItem" si
  INNER JOIN "Sale" s ON s.id = si."saleId"
  CROSS JOIN bounds b
  WHERE s."soldAt" >= b.t_from
    AND s."soldAt" <= b.t_to
  GROUP BY si."productId"
),
cogs AS (
  SELECT
    si."productId" AS product_id,
    SUM(fc.amount) AS cogs
  FROM "FifoConsumption" fc
  INNER JOIN "SaleItem" si ON si.id = fc."saleItemId"
  INNER JOIN "Sale" s ON s.id = si."saleId"
  CROSS JOIN bounds b
  WHERE s."soldAt" >= b.t_from
    AND s."soldAt" <= b.t_to
  GROUP BY si."productId"
),
expenses AS (
  SELECT
  e."productId" AS product_id,
    COALESCE(SUM(e.amount), 0) AS expenses
  FROM "Expense" e
  CROSS JOIN bounds b
  WHERE e."occurredAt" >= b.t_from
    AND e."occurredAt" <= b.t_to
    AND e."productId" IS NOT NULL
  GROUP BY e."productId"
)
SELECT
  p.sku,
  p.name,
  COALESCE(r.revenue, 0)::numeric(14, 2) AS revenue,
  COALESCE(c.cogs, 0)::numeric(14, 2) AS cogs,
  COALESCE(x.expenses, 0)::numeric(14, 2) AS expenses,
  (COALESCE(r.revenue, 0) - COALESCE(c.cogs, 0) - COALESCE(x.expenses, 0))::numeric(14, 2) AS net_profit,
  CASE
    WHEN COALESCE(r.revenue, 0) > 0 THEN ROUND(
      ((COALESCE(r.revenue, 0) - COALESCE(c.cogs, 0) - COALESCE(x.expenses, 0)) / COALESCE(r.revenue, 0)) * 100,
      2
    )
    ELSE 0
  END::numeric(14, 2) AS margin_percent
FROM "Product" p
LEFT JOIN revenue r ON r.product_id = p.id
LEFT JOIN cogs c ON c.product_id = p.id
LEFT JOIN expenses x ON x.product_id = p.id
WHERE p.status = 'ACTIVE'
ORDER BY p.sku;

-- EXPIM:MARKETPLACE_REPORT
WITH bounds AS (
  SELECT
    (:from::text || 'T00:00:00+03:00')::timestamptz AS t_from,
    (:to::text || 'T23:59:59.999+03:00')::timestamptz AS t_to
),
markets AS (
  SELECT unnest(ARRAY['OZON'::"Marketplace", 'WB'::"Marketplace"]) AS marketplace
),
revenue AS (
  SELECT
    s.marketplace,
    SUM(si.quantity * si."unitPrice") AS revenue
  FROM "SaleItem" si
  INNER JOIN "Sale" s ON s.id = si."saleId"
  CROSS JOIN bounds b
  WHERE s."soldAt" >= b.t_from
    AND s."soldAt" <= b.t_to
  GROUP BY s.marketplace
),
cogs AS (
  SELECT
    s.marketplace,
    SUM(fc.amount) AS cogs
  FROM "FifoConsumption" fc
  INNER JOIN "SaleItem" si ON si.id = fc."saleItemId"
  INNER JOIN "Sale" s ON s.id = si."saleId"
  CROSS JOIN bounds b
  WHERE s."soldAt" >= b.t_from
    AND s."soldAt" <= b.t_to
  GROUP BY s.marketplace
),
expenses AS (
  SELECT
    e.marketplace,
    SUM(e.amount) AS expenses
  FROM "Expense" e
  CROSS JOIN bounds b
  WHERE e."occurredAt" >= b.t_from
    AND e."occurredAt" <= b.t_to
  GROUP BY e.marketplace
)
SELECT
  m.marketplace::text AS marketplace,
  COALESCE(r.revenue, 0)::numeric(14, 2) AS revenue,
  COALESCE(c.cogs, 0)::numeric(14, 2) AS cogs,
  COALESCE(x.expenses, 0)::numeric(14, 2) AS expenses,
  (COALESCE(r.revenue, 0) - COALESCE(c.cogs, 0) - COALESCE(x.expenses, 0))::numeric(14, 2) AS net_profit,
  CASE
    WHEN COALESCE(r.revenue, 0) > 0 THEN ROUND(
      ((COALESCE(r.revenue, 0) - COALESCE(c.cogs, 0) - COALESCE(x.expenses, 0)) / COALESCE(r.revenue, 0)) * 100,
      2
    )
    ELSE 0
  END::numeric(14, 2) AS margin_percent
FROM markets m
LEFT JOIN revenue r ON r.marketplace = m.marketplace
LEFT JOIN cogs c ON c.marketplace = m.marketplace
LEFT JOIN expenses x ON x.marketplace = m.marketplace
ORDER BY m.marketplace;