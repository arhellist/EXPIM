'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/', label: 'Дашборд' },
  { href: '/reports', label: 'Отчёты' },
  { href: '/purchases', label: 'Поступления' },
  { href: '/sales', label: 'Продажи' },
  { href: '/returns', label: 'Возвраты' },
  { href: '/inventory', label: 'Остатки' },
  { href: '/integrations', label: 'Интеграции' },
] as const;

type Props = {
  mobileOpen?: boolean;
  onNavigate?: () => void;
};

export function AppSidebar({ mobileOpen = false, onNavigate }: Props) {
  const pathname = usePathname();

  return (
    <aside
      className="app-sidebar flex h-full flex-col border-r border-expim-border bg-expim-bg1/90 backdrop-blur-md"
      style={{ width: '260px' }}
      data-testid="app-sidebar"
      aria-label="Основная навигация"
    >
      <div className="border-b border-expim-border px-5 py-6">
        <div className="font-display text-xl font-semibold tracking-tight text-white">
          EXPIM
        </div>
        <p className="mt-1 text-xs text-expim-text-secondary">Управленческая аналитика</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3" role="navigation" aria-label="Разделы">
        {NAV.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`rounded-expim-sm px-3 py-2.5 text-sm transition ${
                active
                  ? 'bg-white/5 font-medium text-white shadow-[inset_3px_0_0_0_var(--color-accent-cyan)]'
                  : 'text-expim-text-secondary hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="hidden px-4 py-3 text-xs text-expim-text-secondary md:block" data-sidebar-width-marker>
        {/* Маркер ширины для A07.2 */}
      </div>
      {/* mobileOpen влияет на класс родителя через data-attr на shell */}
      <span className="sr-only">{mobileOpen ? 'menu-open' : 'menu-closed'}</span>
    </aside>
  );
}

export const SHELL_ROUTES = NAV.map((n) => n.href);