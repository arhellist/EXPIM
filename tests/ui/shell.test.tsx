/**
 * @vitest-environment jsdom
 */
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppSidebar, SHELL_ROUTES } from '@/components/layout/AppSidebar';
import { AppTopbar } from '@/components/layout/AppTopbar';
import { FiltersProvider, useFilters } from '@/components/layout/FiltersProvider';
import AppLayout from '@/app/(app)/layout';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ prefetch: vi.fn(), push: vi.fn(), replace: vi.fn() }),
}));

afterEach(() => {
  cleanup();
});

function MarketplaceReader() {
  const { marketplace } = useFilters();
  return <span data-testid="marketplace-value">{marketplace}</span>;
}

describe('EXPIM UI shell', () => {
  it('A07.1 — sidebar и topbar на главной оболочке', () => {
    // @acceptance A07.1
    render(
      <FiltersProvider>
        <div className="app-shell" data-testid="app-shell">
          <AppSidebar />
          <AppTopbar />
        </div>
      </FiltersProvider>,
    );
    expect(screen.getByTestId('app-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('marketplace-pills')).toBeInTheDocument();
  });

  it('A07.2 — sidebar 260px на desktop', () => {
    // @acceptance A07.2
    const { getByTestId } = render(<AppSidebar />);
    const sidebar = getByTestId('app-sidebar');
    expect(sidebar).toHaveStyle({ width: '260px' });
  });

  it('A07.3 — pill WB меняет marketplace в контексте', () => {
    // @acceptance A07.3
    const { getByRole, getByTestId } = render(
      <FiltersProvider>
        <AppTopbar />
        <MarketplaceReader />
      </FiltersProvider>,
    );
    fireEvent.click(getByRole('button', { name: 'WB' }));
    expect(getByTestId('marketplace-value')).toHaveTextContent('WB');
  });

  it('A07.4 — hamburger открывает навигацию на mobile', () => {
    // @acceptance A07.4
    const { getByTestId, getByRole } = render(
      <AppLayout>
        <div>content</div>
      </AppLayout>,
    );
    const shell = getByTestId('app-shell');
    expect(shell).toHaveAttribute('data-mobile-open', 'false');
    fireEvent.click(getByRole('button', { name: 'Открыть меню' }));
    expect(shell).toHaveAttribute('data-mobile-open', 'true');
    expect(getByTestId('app-sidebar')).toBeInTheDocument();
  });

  it('A07.5 — все маршруты shell в навигации', () => {
    // @acceptance A07.5
    const { getByRole } = render(<AppSidebar />);
    const nav = getByRole('navigation');
    const links = within(nav).getAllByRole('link');
    const hrefs = links.map((a) => a.getAttribute('href'));
    for (const route of SHELL_ROUTES) {
      expect(hrefs).toContain(route);
    }
  });
});