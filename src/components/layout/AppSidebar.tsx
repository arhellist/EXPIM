'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useNavigation } from '@/components/layout/NavigationProvider';
import { icons, NavIcon } from '@/components/layout/navIcons';

const GROUPS: Array<{
  label: string;
  items: Array<{ href: string; label: string; icon: keyof typeof icons }>;
}> = [
  {
    label: 'Обзор',
    items: [
      { href: '/', label: 'Дашборд', icon: 'dashboard' },
      { href: '/reports', label: 'Отчёты', icon: 'reports' },
    ],
  },
  {
    label: 'Операции',
    items: [
      { href: '/purchases', label: 'Поступления', icon: 'purchases' },
      { href: '/sales', label: 'Продажи', icon: 'sales' },
      { href: '/expenses', label: 'Расходы', icon: 'expenses' },
      { href: '/returns', label: 'Возвраты', icon: 'returns' },
      { href: '/inventory', label: 'Остатки', icon: 'inventory' },
    ],
  },
  {
    label: 'Система',
    items: [{ href: '/integrations', label: 'Интеграции', icon: 'integrations' }],
  },
];

type Props = {
  mobileOpen?: boolean;
  onNavigate?: () => void;
};

function isItemActive(itemHref: string, pathname: string, pendingHref: string | null): boolean {
  if (pendingHref) return pendingHref === itemHref;
  if (itemHref === pathname) return true;
  if (itemHref !== '/' && pathname.startsWith(itemHref)) return true;
  return false;
}

export function AppSidebar({ mobileOpen = false, onNavigate }: Props) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const { pendingHref, navigateTo } = useNavigation();

  useEffect(() => {
    for (const g of GROUPS) {
      for (const item of g.items) router.prefetch(item.href);
    }
  }, [router]);

  return (
    <aside
      className="app-sidebar sidebar-panel"
      style={{ width: '260px' }}
      data-testid="app-sidebar"
      aria-label="Основная навигация"
    >
      <div className="brand">
        <div className="brand-logo">
          <span>EX</span>
        </div>
        <div>
          <div className="brand-name">EXPIM</div>
          <div className="brand-sub">Analytics</div>
        </div>
      </div>

      <nav className="sidebar-nav flex flex-col gap-7">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <div className="nav-group-label">{group.label}</div>
            <div className="nav">
              {group.items.map((item) => {
                const active = isItemActive(item.href, pathname, pendingHref);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch
                    className={`nav-item${active ? ' active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      if (isItemActive(item.href, pathname, null)) return;
                      e.preventDefault();
                      navigateTo(item.href);
                      onNavigate?.();
                    }}
                    onClick={(e) => {
                      if (isItemActive(item.href, pathname, null)) return;
                      e.preventDefault();
                    }}
                  >
                    <NavIcon>{icons[item.icon]}</NavIcon>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <strong>
          <span className="status-dot" />
          Система активна
        </strong>
        Демо-режим · mock-синхронизация
      </div>
      <span className="sr-only">{mobileOpen ? 'menu-open' : 'menu-closed'}</span>
    </aside>
  );
}

export const SHELL_ROUTES = GROUPS.flatMap((g) => g.items.map((i) => i.href));