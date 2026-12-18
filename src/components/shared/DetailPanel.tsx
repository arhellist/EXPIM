'use client';

import { useEffect } from 'react';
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
    <div className="detail-panel fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-expim-border bg-expim-bg1/95 p-4 shadow-2xl backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg text-white">{title}</h2>
        <button type="button" className="pill" data-testid="detail-panel-close" onClick={onClose}>
          Закрыть
        </button>
      </div>
      {loading ? <p className="text-expim-text-secondary">Загрузка…</p> : null}
      {error ? <p className="text-expim-magenta">{error}</p> : null}
      {payload ? (
        <pre
          className="max-h-[70vh] overflow-auto rounded-expim-sm border border-expim-border bg-black/30 p-3 text-xs font-mono text-expim-text-secondary"
          data-testid="detail-panel-body"
        >
          {JSON.stringify(payload, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}

export type SelectedOperation = {
  type: OperationType;
  id: string;
  label: string;
};