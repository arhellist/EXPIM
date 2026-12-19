import type { FinancialTransactionType, Marketplace, Prisma } from '@prisma/client';
import Decimal from 'decimal.js';
import { aggregatePeriodMetrics, money } from '@/domain/finance/aggregates';
import type { PeriodQuery } from '@/lib/validation/reports';
import { prisma } from '@/infrastructure/prisma/client';

/** Границы периода inclusive по календарным дням Москвы. */
export function periodBounds(fromYmd: string, toYmd: string): { from: Date; to: Date } {
  return {
    from: new Date(`${fromYmd}T00:00:00+03:00`),
    to: new Date(`${toYmd}T23:59:59.999+03:00`),
  };
}

const fmt = (d: Decimal) => d.toFixed(2);

const mskDayKey = (d: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow' }).format(d);

function saleWhere(period: { from: Date; to: Date }, marketplace?: Marketplace): Prisma.SaleWhereInput {
  return {
    soldAt: { gte: period.from, lte: period.to },
    ...(marketplace ? { marketplace } : {}),
  };
}

async function loadSaleItemsForPeriod(period: { from: Date; to: Date }, marketplace?: Marketplace) {
  return prisma.saleItem.findMany({
    where: { sale: saleWhere(period, marketplace) },
    select: {
      productId: true,
      quantity: true,
      unitPrice: true,
      product: { select: { sku: true, name: true } },
      sale: { select: { marketplace: true, soldAt: true } },
    },
  });
}

async function sumFinancialTypes(
  types: FinancialTransactionType[],
  period: { from: Date; to: Date },
  marketplace?: Marketplace,
  productId?: string,
): Promise<Decimal> {
  const agg = await prisma.financialTransaction.aggregate({
    _sum: { amount: true },
    where: {
      type: { in: types },
      occurredAt: { gte: period.from, lte: period.to },
      ...(marketplace ? { marketplace } : {}),
      ...(productId ? { productId } : {}),
    },
  });
  return money(agg._sum.amount?.toString() ?? '0');
}

async function loadCogsTotal(period: { from: Date; to: Date }, marketplace?: Marketplace): Promise<Decimal> {
  const cogs = await sumFinancialTypes(['COGS'], period, marketplace);
  const returned = await sumFinancialTypes(['RETURN_COGS'], period, marketplace);
  return cogs.minus(returned);
}

async function loadExpensesTotal(period: { from: Date; to: Date }, marketplace?: Marketplace): Promise<Decimal> {
  const agg = await prisma.expense.aggregate({
    _sum: { amount: true },
    where: {
      occurredAt: { gte: period.from, lte: period.to },
      ...(marketplace ? { marketplace } : {}),
    },
  });
  return money(agg._sum.amount?.toString() ?? '0');
}

async function loadInventoryValue(): Promise<Decimal> {
  const lots = await prisma.inventoryLot.findMany({
    select: { quantityRemaining: true, unitCost: true },
  });
  return lots.reduce(
    (s, l) => s.plus(money(l.unitCost.toString()).mul(l.quantityRemaining)),
    new Decimal(0),
  );
}

export async function computePeriodKpi(query: PeriodQuery) {
  const period = periodBounds(query.from, query.to);
  const mp = query.marketplace;
  const saleItems = await loadSaleItemsForPeriod(period, mp);
  const cogsTotal = await loadCogsTotal(period, mp);
  const expensesTotal = await loadExpensesTotal(period, mp);
  const inventoryValue = await loadInventoryValue();

  const revenueFromSales = saleItems.reduce(
    (s, si) => s.plus(money(si.unitPrice.toString()).mul(si.quantity)),
    new Decimal(0),
  );
  const revenueReturns = await sumFinancialTypes(['RETURN_REVENUE'], period, mp);
  const revenueNet = revenueFromSales.minus(revenueReturns);

  const metrics = aggregatePeriodMetrics({
    sales: [
      {
        quantity: 1,
        unitPrice: revenueNet,
      },
    ],
    cogsTotal,
    expensesTotal,
    inventoryValue,
  });

  return {
    revenue: fmt(metrics.revenue),
    cogs: fmt(metrics.cogs),
    expenses: fmt(metrics.expenses),
    grossProfit: fmt(metrics.grossProfit),
    netProfit: fmt(metrics.netProfit),
    marginPercent: metrics.marginPercent.toFixed(2),
    inventoryValue: fmt(metrics.inventoryValue),
  };
}

export async function getDashboardPayload(query: PeriodQuery) {
  const period = periodBounds(query.from, query.to);
  const kpi = await computePeriodKpi(query);

  const saleItems = await loadSaleItemsForPeriod(period, query.marketplace);
  const byDay = new Map<string, Decimal>();
  for (const si of saleItems) {
    const day = mskDayKey(si.sale.soldAt);
    const line = money(si.unitPrice.toString()).mul(si.quantity);
    byDay.set(day, (byDay.get(day) ?? new Decimal(0)).plus(line));
  }
  const revenueByDay = Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date, revenue: fmt(amount) }));

  const byProduct = new Map<string, { sku: string; name: string; revenue: Decimal }>();
  for (const si of saleItems) {
    const cur = byProduct.get(si.productId) ?? {
      sku: si.product.sku,
      name: si.product.name,
      revenue: new Decimal(0),
    };
    cur.revenue = cur.revenue.plus(money(si.unitPrice.toString()).mul(si.quantity));
    byProduct.set(si.productId, cur);
  }
  const topProducts = Array.from(byProduct.values())
    .sort((a, b) => b.revenue.comparedTo(a.revenue))
    .map((p) => ({ sku: p.sku, name: p.name, revenue: fmt(p.revenue) }));

  const expenseRows = await prisma.expense.groupBy({
    by: ['type'],
    _sum: { amount: true },
    where: {
      occurredAt: { gte: period.from, lte: period.to },
      ...(query.marketplace ? { marketplace: query.marketplace } : {}),
    },
  });
  const expenseStructure = expenseRows.map((r) => ({
    type: r.type,
    amount: fmt(money(r._sum.amount?.toString() ?? '0')),
  }));

  const mpRows = await getMarketplaceReportRows(query.from, query.to);

  const saleLinesRaw = await prisma.saleItem.findMany({
    where: { sale: saleWhere(period, query.marketplace) },
    include: {
      product: { select: { name: true, sku: true } },
      fifoConsumptions: { select: { amount: true } },
      sale: {
        select: {
          id: true,
          marketplace: true,
          soldAt: true,
          expenses: { select: { amount: true } },
          items: { select: { quantity: true, unitPrice: true } },
        },
      },
    },
    orderBy: { sale: { soldAt: 'desc' } },
  });

  const profitByDayMap = new Map<string, { revenue: Decimal; profit: Decimal }>();
  const recentSaleLines: Array<{
    saleId: string;
    saleItemId: string;
    soldAt: string;
    marketplace: Marketplace;
    productName: string;
    quantity: number;
    revenue: string;
    cogs: string;
    expenses: string;
    profit: string;
  }> = [];

  for (const si of saleLinesRaw) {
    const lineRevenue = money(si.unitPrice.toString()).mul(si.quantity);
    const cogs = si.fifoConsumptions.reduce(
      (s, c) => s.plus(money(c.amount.toString())),
      new Decimal(0),
    );
    const saleRevenue = si.sale.items.reduce(
      (s, row) => s.plus(money(row.unitPrice.toString()).mul(row.quantity)),
      new Decimal(0),
    );
    const saleExpenseTotal = si.sale.expenses.reduce(
      (s, e) => s.plus(money(e.amount.toString())),
      new Decimal(0),
    );
    const expenseShare = saleRevenue.isZero()
      ? new Decimal(0)
      : saleExpenseTotal.mul(lineRevenue).div(saleRevenue);
    const profit = lineRevenue.minus(cogs).minus(expenseShare);
    const day = mskDayKey(si.sale.soldAt);
    const dayRow = profitByDayMap.get(day) ?? { revenue: new Decimal(0), profit: new Decimal(0) };
    dayRow.revenue = dayRow.revenue.plus(lineRevenue);
    dayRow.profit = dayRow.profit.plus(profit);
    profitByDayMap.set(day, dayRow);

    recentSaleLines.push({
      saleId: si.sale.id,
      saleItemId: si.id,
      soldAt: si.sale.soldAt.toISOString(),
      marketplace: si.sale.marketplace,
      productName: si.product.name,
      quantity: si.quantity,
      revenue: fmt(lineRevenue),
      cogs: fmt(cogs),
      expenses: fmt(expenseShare),
      profit: fmt(profit),
    });
  }

  const profitByDay = Array.from(profitByDayMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({ date, profit: fmt(v.profit) }));

  const byProductProfit = new Map<string, { sku: string; name: string; netProfit: Decimal }>();
  for (const si of saleLinesRaw) {
    const lineRevenue = money(si.unitPrice.toString()).mul(si.quantity);
    const cogs = si.fifoConsumptions.reduce(
      (s, c) => s.plus(money(c.amount.toString())),
      new Decimal(0),
    );
    const saleRevenue = si.sale.items.reduce(
      (s, row) => s.plus(money(row.unitPrice.toString()).mul(row.quantity)),
      new Decimal(0),
    );
    const saleExpenseTotal = si.sale.expenses.reduce(
      (s, e) => s.plus(money(e.amount.toString())),
      new Decimal(0),
    );
    const expenseShare = saleRevenue.isZero()
      ? new Decimal(0)
      : saleExpenseTotal.mul(lineRevenue).div(saleRevenue);
    const profit = lineRevenue.minus(cogs).minus(expenseShare);
    const cur = byProductProfit.get(si.product.sku) ?? {
      sku: si.product.sku,
      name: si.product.name,
      netProfit: new Decimal(0),
    };
    cur.netProfit = cur.netProfit.plus(profit);
    byProductProfit.set(si.product.sku, cur);
  }
  const topProductsByProfit = Array.from(byProductProfit.values())
    .sort((a, b) => b.netProfit.comparedTo(a.netProfit))
    .slice(0, 3)
    .map((p) => ({ sku: p.sku, name: p.name, netProfit: fmt(p.netProfit) }));

  const invProducts = await prisma.inventoryLot.findMany({
    where: { quantityRemaining: { gt: 0 } },
    select: {
      quantityRemaining: true,
      unitCost: true,
      product: { select: { name: true } },
    },
  });
  const invByProduct = new Map<string, { name: string; qty: number; value: Decimal }>();
  for (const lot of invProducts) {
    const key = lot.product.name;
    const cur = invByProduct.get(key) ?? { name: lot.product.name, qty: 0, value: new Decimal(0) };
    cur.qty += lot.quantityRemaining;
    cur.value = cur.value.plus(money(lot.unitCost.toString()).mul(lot.quantityRemaining));
    invByProduct.set(key, cur);
  }
  const inventoryLines = Array.from(invByProduct.values())
    .sort((a, b) => b.value.comparedTo(a.value))
    .slice(0, 4)
    .map((r) => ({
      name: r.name,
      quantity: r.qty,
      value: fmt(r.value),
    }));
  const inventoryUnits = inventoryLines.reduce((s, r) => s + r.quantity, 0);

  return {
    kpi,
    revenueByDay,
    profitByDay,
    topProducts,
    topProductsByProfit,
    expenseStructure,
    marketplaceBreakdown: mpRows,
    recentSaleLines: recentSaleLines.slice(0, 12),
    inventorySummary: {
      totalValue: kpi.inventoryValue,
      productCount: invByProduct.size,
      unitCount: inventoryUnits,
      lines: inventoryLines,
    },
  };
}

export async function getProductReportRows(fromYmd: string, toYmd: string, marketplace?: Marketplace) {
  const period = periodBounds(fromYmd, toYmd);
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { id: true, sku: true, name: true },
    orderBy: { sku: 'asc' },
  });

  const rows = [];
  for (const p of products) {
    const saleItems = await prisma.saleItem.findMany({
      where: { productId: p.id, sale: saleWhere(period, marketplace) },
      select: { quantity: true, unitPrice: true },
    });
    const revenueGross = saleItems.reduce(
      (s, si) => s.plus(money(si.unitPrice.toString()).mul(si.quantity)),
      new Decimal(0),
    );
    const revenueRet = await sumFinancialTypes(['RETURN_REVENUE'], period, marketplace, p.id);
    const revenue = revenueGross.minus(revenueRet);
    const cogsGross = await sumFinancialTypes(['COGS'], period, marketplace, p.id);
    const cogsRet = await sumFinancialTypes(['RETURN_COGS'], period, marketplace, p.id);
    const cogs = cogsGross.minus(cogsRet);
    const expAgg = await prisma.expense.aggregate({
      _sum: { amount: true },
      where: {
        productId: p.id,
        occurredAt: { gte: period.from, lte: period.to },
        ...(marketplace ? { marketplace } : {}),
      },
    });
    const expenses = money(expAgg._sum.amount?.toString() ?? '0');
    const netProfit = revenue.minus(cogs).minus(expenses);
    if (revenue.isZero() && cogs.isZero() && expenses.isZero()) {
      continue;
    }
    rows.push({
      productId: p.id,
      sku: p.sku,
      name: p.name,
      revenue: fmt(revenue),
      cogs: fmt(cogs),
      expenses: fmt(expenses),
      netProfit: fmt(netProfit),
    });
  }
  return rows;
}

export async function getMarketplaceReportRows(fromYmd: string, toYmd: string) {
  const markets: Marketplace[] = ['OZON', 'WB'];
  const rows = [];
  for (const marketplace of markets) {
    const kpi = await computePeriodKpi({ from: fromYmd, to: toYmd, marketplace });
    rows.push({
      marketplace,
      revenue: kpi.revenue,
      cogs: kpi.cogs,
      expenses: kpi.expenses,
      netProfit: kpi.netProfit,
    });
  }
  return rows;
}

export async function getInventoryPayload() {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: {
      id: true,
      sku: true,
      name: true,
      lots: {
        select: {
          id: true,
          quantityRemaining: true,
          unitCost: true,
          receivedAt: true,
        },
        orderBy: [{ receivedAt: 'asc' }, { id: 'asc' }],
      },
    },
    orderBy: { sku: 'asc' },
  });

  let totalValue = new Decimal(0);
  const items = products.map((p) => {
    const lots = p.lots.map((l) => {
      const value = money(l.unitCost.toString()).mul(l.quantityRemaining);
      totalValue = totalValue.plus(value);
      return {
        id: l.id,
        quantityRemaining: l.quantityRemaining,
        unitCost: l.unitCost.toFixed(2),
        receivedAt: l.receivedAt.toISOString(),
        value: fmt(value),
      };
    });
    const qty = lots.reduce((s, l) => s + l.quantityRemaining, 0);
    return {
      productId: p.id,
      sku: p.sku,
      name: p.name,
      quantityTotal: qty,
      lots,
    };
  });

  return { totalValue: fmt(totalValue), products: items };
}

export async function getProductsPayload() {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    include: { mappings: true },
    orderBy: { sku: 'asc' },
  });
  return products.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    unit: p.unit,
    mappings: p.mappings.map((m) => ({
      marketplace: m.marketplace,
      externalProductId: m.externalProductId,
    })),
  }));
}

export async function getOperationDetails(type: 'sale' | 'purchase' | 'expense', id: string) {
  if (type === 'sale') {
    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            fifoConsumptions: { include: { lot: true } },
            product: { select: { sku: true, name: true } },
          },
        },
        expenses: true,
        financialTransactions: true,
      },
    });
    if (!sale) return null;
    return {
      type: 'sale',
      id: sale.id,
      marketplace: sale.marketplace,
      soldAt: sale.soldAt.toISOString(),
      items: sale.items.map((item) => ({
        id: item.id,
        sku: item.product.sku,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toFixed(2),
        revenue: item.unitPrice.mul(item.quantity).toFixed(2),
        fifo: item.fifoConsumptions.map((c) => ({
          lotId: c.lotId,
          quantity: c.quantity,
          unitCost: c.unitCost.toFixed(2),
          amount: c.amount.toFixed(2),
          receivedAt: c.lot.receivedAt.toISOString(),
        })),
        financialTransactions: sale.financialTransactions
          .filter((ft) => ft.sourceId === item.id)
          .map((ft) => ({ type: ft.type, amount: ft.amount.toFixed(2) })),
      })),
      expenses: sale.expenses.map((e) => ({
        id: e.id,
        type: e.type,
        amount: e.amount.toFixed(2),
        occurredAt: e.occurredAt.toISOString(),
      })),
    };
  }

  if (type === 'purchase') {
    const receipt = await prisma.purchaseReceipt.findUnique({
      where: { id },
      include: {
        items: {
          include: { lot: true, product: { select: { sku: true } } },
        },
      },
    });
    if (!receipt) return null;
    return {
      type: 'purchase',
      id: receipt.id,
      receivedAt: receipt.receivedAt.toISOString(),
      documentNumber: receipt.documentNumber,
      items: receipt.items.map((i) => ({
        sku: i.product.sku,
        quantity: i.quantity,
        unitCost: i.unitCost.toFixed(2),
        lot: i.lot
          ? {
              id: i.lot.id,
              quantityRemaining: i.lot.quantityRemaining,
              receivedAt: i.lot.receivedAt.toISOString(),
            }
          : null,
      })),
    };
  }

  const expense = await prisma.expense.findUnique({
    where: { id },
    include: { product: { select: { sku: true } } },
  });
  if (!expense) return null;
  return {
    type: 'expense',
    id: expense.id,
    expenseType: expense.type,
    amount: expense.amount.toFixed(2),
    marketplace: expense.marketplace,
    occurredAt: expense.occurredAt.toISOString(),
    sku: expense.product?.sku ?? null,
    saleId: expense.saleId,
  };
}