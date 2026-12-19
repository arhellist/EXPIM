export const TABLE_PAGE_SIZE = 20;

export function totalPages(totalItems: number, pageSize = TABLE_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(totalItems / pageSize));
}

export function paginateSlice<T>(items: T[], page: number, pageSize = TABLE_PAGE_SIZE): T[] {
  const tp = totalPages(items.length, pageSize);
  const safe = Math.min(Math.max(1, page), tp);
  const start = (safe - 1) * pageSize;
  return items.slice(start, start + pageSize);
}