'use client';

import { useEffect, useMemo, useState } from 'react';
import { paginateSlice, TABLE_PAGE_SIZE, totalPages } from '@/lib/tablePagination';

/** Клиентская пагинация для готового массива строк таблицы. */
export function useTablePage<T>(rows: T[], pageSize = TABLE_PAGE_SIZE, resetDeps: unknown = null) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [resetDeps, rows.length]);

  const tp = totalPages(rows.length, pageSize);
  const safePage = Math.min(page, tp);

  useEffect(() => {
    if (page > tp) setPage(tp);
  }, [page, tp]);

  const slice = useMemo(
    () => paginateSlice(rows, safePage, pageSize),
    [rows, safePage, pageSize],
  );

  return {
    page: safePage,
    setPage,
    totalPages: tp,
    totalItems: rows.length,
    pageSize,
    slice,
  };
}