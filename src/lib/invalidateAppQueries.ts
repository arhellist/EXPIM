import type { QueryClient } from '@tanstack/react-query';

/** После поступления / продажи / возврата — обновить все экраны с KPI и списками. */
export async function invalidateAppQueries(qc: QueryClient): Promise<void> {
  await Promise.all([
    qc.invalidateQueries({ queryKey: ['sales'] }),
    qc.invalidateQueries({ queryKey: ['purchases'] }),
    qc.invalidateQueries({ queryKey: ['dashboard'] }),
    qc.invalidateQueries({ queryKey: ['reports-products'] }),
    qc.invalidateQueries({ queryKey: ['reports-mp'] }),
    qc.invalidateQueries({ queryKey: ['inventory'] }),
    qc.invalidateQueries({ queryKey: ['expenses-table'] }),
    qc.invalidateQueries({ queryKey: ['returns'] }),
  ]);
}