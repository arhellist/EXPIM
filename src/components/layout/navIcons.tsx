import type { ReactNode } from 'react';

const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
};

export function NavIcon({ children }: { children: ReactNode }) {
  return <span className="nav-icon">{children}</span>;
}

export const icons = {
  dashboard: (
    <svg viewBox="0 0 24 24" {...common}>
      <rect x="3" y="3" width="7" height="9" />
      <rect x="14" y="3" width="7" height="5" />
      <rect x="14" y="12" width="7" height="9" />
      <rect x="3" y="16" width="7" height="5" />
    </svg>
  ),
  reports: (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M3 3v18h18" />
      <path d="M7 14l4-4 4 4 5-5" />
    </svg>
  ),
  purchases: (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M3 7l9-4 9 4-9 4-9-4z" />
      <path d="M3 7v10l9 4 9-4V7" />
    </svg>
  ),
  sales: (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  ),
  expenses: (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M12 1v22" />
      <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
    </svg>
  ),
  returns: (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M3 7v6h6" />
      <path d="M21 17a9 9 0 00-9-9 9 9 0 00-6.3 2.5L3 13" />
    </svg>
  ),
  inventory: (
    <svg viewBox="0 0 24 24" {...common}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M9 21V9" />
    </svg>
  ),
  integrations: (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1" />
      <path d="M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1" />
    </svg>
  ),
};