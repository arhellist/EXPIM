'use client';

import { Fragment, useState } from 'react';
import { TablePagination } from '@/components/shared/TablePagination';
import { useTablePage } from '@/hooks/useTablePage';
import type { InventoryProductDto } from '@/lib/api/inventory';
import { formatRub } from '@/lib/format';

type Props = {
  products: InventoryProductDto[];
};

function productValue(p: InventoryProductDto): number {
  return p.lots.reduce((s, l) => s + Number(l.value), 0);
}

export function InventoryTable({ products }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const tablePage = useTablePage(products, undefined, products.length);

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <span className="dot-accent" />
          Остатки по товарам
        </div>
      </div>
      <div className="table-wrap">
        <table className="min-w-[720px]">
          <thead>
            <tr>
              <th className="w-10" />
              <th>Товар</th>
              <th className="num-center">SKU</th>
              <th className="num-center">Остаток, шт</th>
              <th className="num-center">Стоимость</th>
            </tr>
          </thead>
          <tbody data-testid="inventory-table">
            {tablePage.slice.map((p) => {
              const isOpen = expanded === p.productId;
              const value = productValue(p);
              const canExpand = p.quantityTotal > 0;
              return (
                <Fragment key={p.productId}>
                  <tr
                    className={canExpand ? 'cursor-pointer' : undefined}
                    data-testid={`inventory-row-${p.sku}`}
                    onClick={() => {
                      if (!canExpand) return;
                      setExpanded(isOpen ? null : p.productId);
                    }}
                  >
                    <td className="num">{canExpand ? (isOpen ? '▼' : '▶') : ''}</td>
                    <td>{p.name}</td>
                    <td className="num-center font-mono strong">{p.sku}</td>
                    <td className="num-center font-mono strong" data-testid={`qty-${p.sku}`}>
                      {p.quantityTotal}
                    </td>
                    <td className="num-center font-mono strong">{formatRub(value)}</td>
                  </tr>
                {isOpen ? (
                  <tr data-testid={`lots-${p.sku}`}>
                    <td colSpan={5} className="bg-black/20 px-6 py-3">
                      <table className="w-full text-xs text-expim-text-secondary">
                        <thead>
                          <tr>
                            <th className="py-1 text-left">Закупочная партия</th>
                            <th className="py-1 text-left">Дата поступления</th>
                            <th className="py-1 text-right">Остаток</th>
                            <th className="py-1 text-right font-mono">Себестоимость</th>
                          </tr>
                        </thead>
                        <tbody>
                          {p.lots.map((lot) => (
                            <tr key={lot.id} data-testid={`lot-row-${lot.id}`}>
                              <td className="py-1 font-mono">{lot.id.slice(0, 8)}…</td>
                              <td className="py-1">{lot.receivedAt.slice(0, 10)}</td>
                              <td className="py-1 text-right">{lot.quantityRemaining}</td>
                              <td className="py-1 text-right font-mono">{formatRub(lot.unitCost)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            );
          })}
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