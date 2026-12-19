'use client';

import type { InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

/** type=date с открытием календаря по клику/фокусу (где поддерживается). */
export function DateInput({ className, onClick, onFocus, ...rest }: Props) {
  const openPicker = (el: HTMLInputElement | null) => {
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      void 0;
    }
  };

  return (
    <input
      type="date"
      className={className}
      onClick={(e) => {
        openPicker(e.currentTarget);
        onClick?.(e);
      }}
      onFocus={(e) => {
        openPicker(e.currentTarget);
        onFocus?.(e);
      }}
      {...rest}
    />
  );
}