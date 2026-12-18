import type { ExpenseType, Marketplace } from '@prisma/client';

export type MarketplacePath = 'ozon' | 'wb';

export function pathToMarketplace(path: MarketplacePath): Marketplace {
  return path === 'ozon' ? 'OZON' : 'WB';
}

export function isMarketplacePath(value: string): value is MarketplacePath {
  return value === 'ozon' || value === 'wb';
}

export type MockSaleLine = {
  externalSaleId: string;
  soldAt: string;
  externalProductId: string;
  quantity: number;
  unitPrice: string;
};

export type MockExpenseLine = {
  externalExpenseId: string;
  externalSaleId: string;
  type: ExpenseType;
  amount: string;
  occurredAt: string;
  externalProductId?: string;
};

export type MockReturnLine = {
  externalReturnId: string;
  externalSaleId: string;
  externalProductId: string;
  quantity: number;
  amount: string;
  returnedAt: string;
};

export type MarketplaceSyncBundle = {
  sales: MockSaleLine[];
  returns: MockReturnLine[];
  expenses: MockExpenseLine[];
};

export interface MarketplaceAdapter {
  readonly marketplace: Marketplace;
  fetchBundle(): Promise<MarketplaceSyncBundle>;
}

export type SyncJobStats = {
  salesCreated: number;
  salesSkipped: number;
  expensesCreated: number;
  expensesSkipped: number;
  returnsCreated: number;
  returnsSkipped: number;
};