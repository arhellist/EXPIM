import type Decimal from 'decimal.js';

export type Money = Decimal;

export interface SaleLineForMetrics {
  quantity: number;
  unitPrice: Money;
  returnAmount?: Money;
}

export interface PeriodMetricsInput {
  sales: SaleLineForMetrics[];
  cogsTotal: Money;
  expensesTotal: Money;
  inventoryValue: Money;
}

export interface PeriodMetrics {
  revenue: Money;
  cogs: Money;
  expenses: Money;
  grossProfit: Money;
  netProfit: Money;
  marginPercent: Money;
  inventoryValue: Money;
}

export type FinancialEntryType =
  | 'REVENUE'
  | 'COGS'
  | 'EXPENSE'
  | 'RETURN_REVENUE'
  | 'RETURN_COGS';

export interface FinancialEntryDraft {
  type: FinancialEntryType;
  amount: Money;
  occurredAt: Date;
  productId?: string;
  marketplace?: string;
  saleId?: string;
  expenseId?: string;
  sourceType: string;
  sourceId: string;
}