"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { ClienteLoginProvider } from "@/features/cliente/auth/ClienteLoginProvider";
import { SiteFooter } from "@/features/landing/shell/SiteFooter";
import { SiteHeader } from "@/features/landing/shell/SiteHeader";

type SiteLayoutContextValue = {
  hideFooter: boolean;
  setHideFooter: (hide: boolean) => void;
};

const SiteLayoutContext = createContext<SiteLayoutContextValue | null>(null);

export function useSiteLayout(): SiteLayoutContextValue {
  const ctx = useContext(SiteLayoutContext);
  if (!ctx) {
    throw new Error("useSiteLayout debe usarse dentro de PublicSiteShell");
  }
  return ctx;
}

type PublicSiteShellProps = {
  children: ReactNode;
};

/** Cabecera y pie compartidos en la web pública (home, planes, búsqueda, etc.). */
export function PublicSiteShell({ children }: PublicSiteShellProps) {
  const [hideFooter, setHideFooter] = useState(false);
  const layoutValue = useMemo(
    () => ({ hideFooter, setHideFooter }),
    [hideFooter],
  );

  return (
    <SiteLayoutContext.Provider value={layoutValue}>
      <ClienteLoginProvider>
        <SiteHeader />
        <PageTransition>
          <main
            className={
              hideFooter
                ? "flex min-h-0 flex-1 flex-col overflow-hidden"
                : "flex min-h-0 flex-1 flex-col overflow-visible"
            }
          >
            {children}
          </main>
        </PageTransition>
        {hideFooter ? null : <SiteFooter />}
      </ClienteLoginProvider>
    </SiteLayoutContext.Provider>
  );
}
