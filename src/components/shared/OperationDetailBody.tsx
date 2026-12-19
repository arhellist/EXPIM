'use client';

import { formatDayMonth, formatMarketplaceLabel, formatRub } from '@/lib/format';

const EXPENSE_LABELS: Record<string, string> = {
  COMMISSION: 'Комиссия',
  LOGISTICS: 'Логистика',
  ADVERTISING: 'Реклама',
};

type SaleDetail = {
  type: 'sale';
  marketplace: string;
  soldAt: string;
  items: Array<{
    sku: string;
    quantity: number;
    unitPrice: string;
    revenue: string;
    fifo: Array<{ quantity: number; unitCost: string; amount: string; receivedAt: string }>;
  }>;
  expenses: Array<{ type: string; amount: string }>;
};

type PurchaseDetail = {
  type: 'purchase';
  receivedAt: string;
  documentNumber?: string | null;
  items: Array<{
    sku: string;
    quantity: number;
    unitCost: string;
    lot?: { quantityRemaining: number } | null;
  }>;
};

type ExpenseDetail = {
  type: 'expense';
  expenseType: string;
  amount: string;
  marketplace: string;
  occurredAt: string;
  sku: string | null;
};

export function OperationDetailBody({ payload }: { payload: unknown }) {
  if (!payload || typeof payload !== 'object') return null;
  const p = payload as { type?: string };

  if (p.type === 'sale') return <SaleDetailView detail={payload as SaleDetail} />;
  if (p.type === 'purchase') return <PurchaseDetailView detail={payload as PurchaseDetail} />;
  if (p.type === 'expense') return <ExpenseDetailView detail={payload as ExpenseDetail} />;
  return null;
}

function SaleDetailView({ detail }: { detail: SaleDetail }) {
  const item = detail.items[0];
  if (!item) return <p className="text-expim-text-secondary">Нет строк</p>;
  const cogs = item.fifo.reduce((s, f) => s + Number(f.amount), 0);
  const expenses = (detail.expenses ?? []).reduce((s, e) => s + Number(e.amount), 0);
  const revenue = Number(item.revenue);
  const profit = revenue - cogs - expenses;

  return (
    <div data-testid="detail-panel-body">
      <p className="mb-3 text-sm text-expim-text-secondary">
        {formatDayMonth(detail.soldAt)} · {formatMarketplaceLabel(detail.marketplace)}
      </p>
      <div className="detail-panel-block">
        <div className="detail-line">
          <span>{item.sku}</span>
          <span className="v">
            {item.quantity} × {formatRub(item.unitPrice)}
          </span>
        </div>
        <div className="detail-line">
          <span>Выручка</span>
          <span className="v">{formatRub(revenue)}</span>
        </div>
        <div className="detail-line">
          <span>Себестоимость (FIFO)</span>
          <span className="v">−{formatRub(cogs)}</span>
        </div>
        {(detail.expenses ?? []).map((e) => (
          <div key={e.type} className="detail-line">
            <span>{EXPENSE_LABELS[e.type] ?? e.type}</span>
            <span className="v">−{formatRub(e.amount)}</span>
          </div>
        ))}
        <div className="detail-line">
          <span className="font-semibold text-white">Прибыль</span>
          <span className={`v ${profit >= 0 ? 'profit-pos' : 'profit-neg'}`}>
            {profit >= 0 ? '+' : ''}
            {formatRub(profit)}
          </span>
        </div>
      </div>
      {item.fifo.length > 0 ? (
        <div className="mt-4">
          <div className="detail-section-title">Детализация FIFO: списания по партиям</div>
          {item.fifo.map((f, i) => (
            <div key={i} className="detail-line">
              <span>
                {formatDayMonth(f.receivedAt)} · {f.quantity} шт × {formatRub(f.unitCost)}
              </span>
              <span className="v">{formatRub(f.amount)}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function PurchaseDetailView({ detail }: { detail: PurchaseDetail }) {
  return (
    <div data-testid="detail-panel-body">
      <p className="mb-3 text-sm text-expim-text-secondary">
        {formatDayMonth(detail.receivedAt)}
        {detail.documentNumber ? ` · ${detail.documentNumber}` : ''}
      </p>
      {detail.items.map((row, idx) => {
        const sum = Number(row.unitCost) * row.quantity;
        return (
          <div key={`${row.sku}-${idx}`} className="detail-panel-block mb-4">
            <div className="detail-line">
              <span className="font-semibold text-white">{row.sku}</span>
              <span className="v">{row.quantity} шт</span>
            </div>
            <div className="detail-line">
              <span>Цена закупки</span>
              <span className="v">{formatRub(row.unitCost)}</span>
            </div>
            <div className="detail-line">
              <span>Сумма</span>
              <span className="v">{formatRub(sum)}</span>
            </div>
            {row.lot ? (
              <div className="detail-line">
                <span>Остаток партии</span>
                <span className="v">{row.lot.quantityRemaining} шт</span>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function ExpenseDetailView({ detail }: { detail: ExpenseDetail }) {
  return (
    <div data-testid="detail-panel-body">
      <div className="detail-panel-block">
          <div className="detail-line">
            <span>Тип</span>
            <span className="v">{EXPENSE_LABELS[detail.expenseType] ?? detail.expenseType}</span>
          </div>
          <div className="detail-line">
            <span>Площадка</span>
            <span className="v">{formatMarketplaceLabel(detail.marketplace)}</span>
          </div>
          <div className="detail-line">
            <span>Дата</span>
            <span className="v">{formatDayMonth(detail.occurredAt)}</span>
          </div>
          {detail.sku ? (
            <div className="detail-line">
              <span>Товар</span>
              <span className="v">{detail.sku}</span>
            </div>
          ) : null}
          <div className="detail-line">
            <span>Сумма</span>
            <span className="v">{formatRub(detail.amount)}</span>
          </div>
        </div>
    </div>
  );
}