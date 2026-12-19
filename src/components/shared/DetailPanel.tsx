'use client';

import { useEffect } from 'react';
import { OperationDetailBody } from '@/components/shared/OperationDetailBody';
import type { OperationType } from '@/lib/api/operations';

type Props = {
  open: boolean;
  onClose: () => void;
  loading: boolean;
  title: string;
  payload: unknown | null;
  error?: string | null;
};

export function DetailPanel({ open, onClose, loading, title, payload, error }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="drawer-overlay" role="presentation" onClick={onClose}>
      <aside
        className="drawer-panel"
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h2 className="font-display text-lg text-white">{title}</h2>
          <button type="button" className="pill" data-testid="detail-panel-close" onClick={onClose}>
            Закрыть
          </button>
        </div>
        {loading ? <p className="text-expim-text-secondary">Загрузка…</p> : null}
        {error ? <p className="text-expim-magenta">{error}</p> : null}
        {!loading && payload ? <OperationDetailBody payload={payload} /> : null}
      </aside>
    </div>
  );
}

export type SelectedOperation = {
  type: OperationType;
  id: string;
  label: string;
};