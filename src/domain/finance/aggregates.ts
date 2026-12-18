import Decimal from 'decimal.js';
import type { FinancialEntryDraft, FinancialEntryType, PeriodMetrics, PeriodMetricsInput } from './types';

const D = Decimal;

export function money(value: string | number): Decimal {
  return new D(value);
}

/** Черновики финансовых записей из продажи (выручка + COGS). */
export function buildSaleFinancialEntries(params: {
  saleId: string;
  occurredAt: Date;
  productId: string;
  marketplace: string;
  quantity: number;
  unitPrice: Decimal;
  cogsAmount: Decimal;
  saleItemId: string;
}): FinancialEntryDraft[] {
  const revenue = params.unitPrice.mul(params.quantity);
  return [
    {
      type: 'REVENUE',
      amount: revenue,
      occurredAt: params.occurredAt,
      productId: params.productId,
      marketplace: params.marketplace,
      saleId: params.saleId,
      sourceType: 'SALE_ITEM',
      sourceId: params.saleItemId,
    },
    {
      type: 'COGS',
      amount: params.cogsAmount,
      occurredAt: params.occurredAt,
      productId: params.productId,
      marketplace: params.marketplace,
      saleId: params.saleId,
      sourceType: 'SALE_ITEM',
      sourceId: params.saleItemId,
    },
  ];
}

/** Записи возврата: уменьшают выручку и COGS в отчётах за период returnedAt. */
export function buildReturnFinancialEntries(params: {
  returnId: string;
  saleId: string;
  productId: string;
  marketplace: string;
  revenueAmount: Decimal;
  cogsAmount: Decimal;
  returnedAt: Date;
}): FinancialEntryDraft[] {
  return [
    {
      type: 'RETURN_REVENUE',
      amount: params.revenueAmount,
      occurredAt: params.returnedAt,
      productId: params.productId,
      marketplace: params.marketplace,
      saleId: params.saleId,
      sourceType: 'RETURN',
      sourceId: params.returnId,
    },
    {
      type: 'RETURN_COGS',
      amount: params.cogsAmount,
      occurredAt: params.returnedAt,
      productId: params.productId,
      marketplace: params.marketplace,
      saleId: params.saleId,
      sourceType: 'RETURN',
      sourceId: params.returnId,
    },
  ];
}

export function buildExpenseFinancialEntry(params: {
  expenseId: string;
  amount: Decimal;
  occurredAt: Date;
  productId?: string;
  marketplace: string;
  saleId?: string;
}): FinancialEntryDraft {
  return {
    type: 'EXPENSE',
    amount: params.amount,
    occurredAt: params.occurredAt,
    productId: params.productId,
    marketplace: params.marketplace,
    saleId: params.saleId,
    sourceType: 'EXPENSE',
    sourceId: params.expenseId,
  };
}

export function buildFinancialEntries(
  sales: Array<Parameters<typeof buildSaleFinancialEntries>[0]>,
  expenses: Array<Parameters<typeof buildExpenseFinancialEntry>[0]>,
): FinancialEntryDraft[] {
  const out: FinancialEntryDraft[] = [];
  for (const s of sales) out.push(...buildSaleFinancialEntries(s));
  for (const e of expenses) out.push(buildExpenseFinancialEntry(e));
  return out;
}

/** Агрегаты P&L за период по domain-rules.md */
export function aggregatePeriodMetrics(input: PeriodMetricsInput): PeriodMetrics {
  const revenue = input.sales.reduce((sum, line) => {
    const lineRev = line.unitPrice.mul(line.quantity);
    const ret = line.returnAmount ?? new D(0);
    return sum.plus(lineRev).minus(ret);
  }, new D(0));

  const cogs = input.cogsTotal;
  const expenses = input.expensesTotal;
  const grossProfit = revenue.minus(cogs);
  const netProfit = grossProfit.minus(expenses);

  const marginPercent = revenue.isZero()
    ? new D(0)
    : netProfit.div(revenue).mul(100).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  return {
    revenue,
    cogs,
    expenses,
    grossProfit,
    netProfit,
    marginPercent,
    inventoryValue: input.inventoryValue,
  };
}

export function entryTypeLabel(type: FinancialEntryType): string {
  return type;
}