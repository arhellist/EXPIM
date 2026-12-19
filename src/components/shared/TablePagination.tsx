'use client';

type Props = {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
};

export function TablePagination({ page, totalPages, totalItems, pageSize, onPageChange }: Props) {
  if (totalItems <= pageSize) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  return (
    <div className="table-pagination" data-testid="table-pagination">
      <span className="table-pagination-meta">
        {from}–{to} из {totalItems}
      </span>
      <div className="table-pagination-controls">
        <button
          type="button"
          className="pill pagination-btn"
          disabled={page <= 1}
          aria-label="Предыдущая страница"
          onClick={() => onPageChange(page - 1)}
        >
          ←
        </button>
        <span className="table-pagination-pages">
          Стр. {page} / {totalPages}
        </span>
        <button
          type="button"
          className="pill pagination-btn"
          disabled={page >= totalPages}
          aria-label="Следующая страница"
          onClick={() => onPageChange(page + 1)}
        >
          →
        </button>
      </div>
    </div>
  );
}