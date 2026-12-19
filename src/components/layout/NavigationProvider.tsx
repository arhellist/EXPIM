'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';

type Ctx = {
  pendingHref: string | null;
  beginNavigation: (href: string) => void;
  navigateTo: (href: string) => void;
  isNavigating: boolean;
  /** @deprecated используйте isNavigating */
  isTransitioning: boolean;
};

const NavigationContext = createContext<Ctx | null>(null);

function routeMatches(href: string, pathname: string): boolean {
  if (href === pathname) return true;
  if (href !== '/' && pathname.startsWith(href)) return true;
  return false;
}

export function NavigationProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingHref) return;
    if (routeMatches(pendingHref, pathname ?? '/')) {
      setPendingHref(null);
    }
  }, [pathname, pendingHref]);

  const navigateTo = useCallback(
    (href: string) => {
      if (routeMatches(href, pathname ?? '/')) return;
      flushSync(() => {
        setPendingHref(href);
      });
      startTransition(() => {
        router.push(href);
      });
    },
    [pathname, router],
  );

  const beginNavigation = useCallback(
    (href: string) => {
      flushSync(() => {
        if (!routeMatches(href, pathname ?? '/')) setPendingHref(href);
      });
    },
    [pathname],
  );

  const isNavigating = pendingHref !== null || isPending;

  const value = useMemo(
    () => ({
      pendingHref,
      beginNavigation,
      navigateTo,
      isNavigating,
      isTransitioning: isNavigating,
    }),
    [pendingHref, beginNavigation, navigateTo, isNavigating],
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): Ctx {
  const ctx = useContext(NavigationContext);
  if (ctx) return ctx;
  return {
    pendingHref: null,
    beginNavigation: () => {},
    navigateTo: () => {},
    isNavigating: false,
    isTransitioning: false,
  };
}