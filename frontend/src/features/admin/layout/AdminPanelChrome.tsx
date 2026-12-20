"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PanelMenuButton, PanelSidebar } from "@/components/ui/PanelSidebar";
import { AdminAccountDialog } from "@/features/admin/layout/AdminAccountDialog";
import { AdminNotificationsProvider } from "@/features/admin/layout/AdminNotificationsContext";
import { AdminPanelProvider } from "@/features/admin/layout/AdminPanelContext";
import { getAdminPanelSections } from "@/features/admin/layout/admin-panel-sections";
import { clearAdminSession } from "@/features/auth/admin/admin-session";
import { endServerSession } from "@/features/auth/shared/session-revocation";
import { useI18n } from "@/i18n/I18nProvider";

type AdminPanelChromeProps = {
  children: React.ReactNode;
};

const SIDEBAR_PINNED_KEY = "asoleg-admin-sidebar-pinned";

/**
 * Layout del panel: sidebar vertical azul + área de contenido.
 */
export function AdminPanelChrome({ children }: AdminPanelChromeProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { dictionary } = useI18n();
  const { admin } = dictionary;
  const sections = useMemo(() => getAdminPanelSections(admin), [admin]);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const logout = () => {
    endServerSession("admin");
    clearAdminSession();
    router.replace("/admin");
  };

  return (
    <AdminPanelProvider openAccount={() => setAccountOpen(true)} logout={logout}>
      <AdminNotificationsProvider>
        <div className="flex h-dvh w-full overflow-hidden">
        <PanelSidebar
          panelLabel={admin.panelLabel}
          navLabel={admin.sectionsNav}
          items={sections}
          pathname={pathname}
          storageKey={SIDEBAR_PINNED_KEY}
          mobileOpen={mobileNavOpen}
          onMobileClose={() => setMobileNavOpen(false)}
        />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface">
          <header className="flex shrink-0 items-center gap-3 border-b border-outline-variant bg-primary-container px-4 py-3 text-on-primary lg:hidden">
            <PanelMenuButton open={mobileNavOpen} onClick={() => setMobileNavOpen(true)} />
            <div className="min-w-0">
              <p className="truncate font-display-lg text-headline-sm">ASOLEG</p>
              <p className="text-label-caps uppercase tracking-wide text-on-primary/75">
                {admin.panelLabel}
              </p>
            </div>
          </header>

          {/* Solo esta zona hace scroll; sidebar y cabecera sticky quedan fijas */}
          <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4 sm:py-5 md:px-5 md:py-6 lg:px-6 xl:px-8">
            <div className="mx-auto w-full min-w-0 max-w-none pb-6">{children}</div>
          </main>
        </div>

        <AdminAccountDialog
          open={accountOpen}
          onClose={() => setAccountOpen(false)}
        />
        </div>
      </AdminNotificationsProvider>
    </AdminPanelProvider>
  );
}
