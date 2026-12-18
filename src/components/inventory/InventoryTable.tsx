'use client';

import { Fragment, useState } from 'react';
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

  return (
    <div className="table-wrap overflow-x-auto rounded-expim border border-expim-border">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="sticky top-0 z-10 border-b border-expim-border bg-expim-bg1 text-expim-text-secondary">
          <tr>
            <th className="px-4 py-3" />
            <th className="px-4 py-3">Товар</th>
            <th className="px-4 py-3">SKU</th>
            <th className="px-4 py-3 text-right">Остаток, шт</th>
            <th className="px-4 py-3 text-right font-mono">Стоимость</th>
          </tr>
        </thead>
        <tbody data-testid="inventory-table">
          {products.map((p) => {
            const isOpen = expanded === p.productId;
            const value = productValue(p);
            return (
              <Fragment key={p.productId}>
                <tr
                  className="cursor-pointer border-b border-expim-border/60 hover:bg-white/5"
                  data-testid={`inventory-row-${p.sku}`}
                  onClick={() => setExpanded(isOpen ? null : p.productId)}
                >
                  <td className="px-4 py-3 text-expim-cyan">{isOpen ? '▼' : '▶'}</td>
                  <td className="px-4 py-3">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                  <td className="px-4 py-3 text-right font-mono" data-testid={`qty-${p.sku}`}>
                    {p.quantityTotal}
                  </td>
                  <td className="num px-4 py-3 text-right font-mono">{formatRub(value)}</td>
                </tr>
                {isOpen ? (
                  <tr data-testid={`lots-${p.sku}`}>
                    <td colSpan={5} className="bg-black/20 px-6 py-3">
                      <table className="w-full text-xs text-expim-text-secondary">
                        <thead>
                          <tr>
                            <th className="py-1 text-left">Партия (FIFO)</th>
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
  );
}