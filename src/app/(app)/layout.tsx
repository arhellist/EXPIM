'use client';

import { useState, type ReactNode } from 'react';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { AppTopbar } from '@/components/layout/AppTopbar';
import { FiltersProvider } from '@/components/layout/FiltersProvider';
import { QueryProvider } from '@/components/providers/QueryProvider';

export default function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <QueryProvider>
    <FiltersProvider>
      <div className="app-shell" data-mobile-open={mobileOpen} data-testid="app-shell">
        <AppSidebar mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
        {mobileOpen ? (
          <button
            type="button"
            aria-label="Закрыть меню"
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}
        <div className="flex min-h-screen min-w-0 flex-col">
          <AppTopbar onMenuClick={() => setMobileOpen(true)} />
          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </FiltersProvider>
    </QueryProvider>
  );
}