'use client';

import { useState, type ReactNode } from 'react';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { AppTopbar } from '@/components/layout/AppTopbar';
import { AmbientBackground } from '@/components/layout/AmbientBackground';
import { FiltersProvider } from '@/components/layout/FiltersProvider';
import { NavigationProvider, useNavigation } from '@/components/layout/NavigationProvider';
import { SectionLoader } from '@/components/layout/SectionLoader';
import { QueryProvider } from '@/components/providers/QueryProvider';

function MainContent({ children }: { children: ReactNode }) {
  const { isNavigating } = useNavigation();
  return (
    <div className="expim-content">
      {isNavigating ? <SectionLoader /> : children}
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <QueryProvider>
      <NavigationProvider>
        <FiltersProvider>
          <AmbientBackground />
          <div
            className="app-shell expim-app min-h-screen"
            data-mobile-open={mobileOpen}
            data-testid="app-shell"
          >
            <AppSidebar mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
            {mobileOpen ? (
              <button
                type="button"
                aria-label="Закрыть меню"
                className="fixed inset-0 z-30 bg-black/50 md:hidden"
                onClick={() => setMobileOpen(false)}
              />
            ) : null}
            <div className="main-column min-w-0">
              <AppTopbar onMenuClick={() => setMobileOpen(true)} />
              <MainContent>{children}</MainContent>
            </div>
          </div>
        </FiltersProvider>
      </NavigationProvider>
    </QueryProvider>
  );
}