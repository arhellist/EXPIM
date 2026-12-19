'use client';

import { useQuery } from '@tanstack/react-query';
import { TablePagination } from '@/components/shared/TablePagination';
import { useTablePage } from '@/hooks/useTablePage';
import { listExpenses } from '@/lib/api/expenses';
import { formatMarketplaceLabel, formatRub } from '@/lib/format';

export default function ExpensesPage() {
  const expensesQ = useQuery({ queryKey: ['expenses-table'], queryFn: listExpenses });
  const rows = expensesQ.data ?? [];
  const tablePage = useTablePage(rows, undefined, rows.length);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">
            <span className="dot-accent" />
            Расходы по товарам
          </div>
          <div className="card-sub">Комиссия, логистика и реклама</div>
        </div>
      </div>
      <div className="table-wrap">
        <table className="min-w-[640px]">
          <thead>
            <tr>
              <th>Площадка</th>
              <th>Товар</th>
              <th className="num">Комиссия</th>
              <th className="num">Логистика</th>
              <th className="num">Реклама</th>
            </tr>
          </thead>
          <tbody data-testid="expenses-table">
            {expensesQ.isLoading ? (
              <tr>
                <td colSpan={5}>Загрузка…</td>
              </tr>
            ) : null}
            {tablePage.slice.map((r, idx) => (
              <tr key={`${r.marketplace}-${r.productName}-${idx}`}>
                <td>{formatMarketplaceLabel(r.marketplace)}</td>
                <td>{r.productName}</td>
                <td className="num strong">{formatRub(r.commission)}</td>
                <td className="num strong">{formatRub(r.logistics)}</td>
                <td className="num strong">{formatRub(r.advertising)}</td>
              </tr>
            ))}
            {!expensesQ.isLoading && rows.length === 0 ? (
              <tr>
                <td colSpan={5}>Нет расходов</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <TablePagination
        page={tablePage.page}
        totalPages={tablePage.totalPages}
        totalItems={tablePage.totalItems}
        pageSize={tablePage.pageSize}
        onPageChange={tablePage.setPage}
      />
    </div>
  );
}