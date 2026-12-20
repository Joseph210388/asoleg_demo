"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { AccountMenu } from "@/components/ui/AccountMenu";
import { useLawyerChatNotifications } from "@/features/chat/useChatNotifications";
import { isWithin, PanelMenuButton, PanelSidebar } from "@/components/ui/PanelSidebar";
import { PrivateMediaImage } from "@/features/media/PrivateMediaImage";
import { clearProfesionalSession, getProfesionalToken } from "@/features/auth/profesional/profesional-session";
import { endServerSession } from "@/features/auth/shared/session-revocation";
import { PendingApprovalNotice } from "@/features/profesional/layout/PendingApprovalNotice";
import {
  ProfesionalResumenProvider,
  useProfesionalResumen,
} from "@/features/profesional/layout/ProfesionalResumenContext";
import { PROFESIONAL_SECTIONS } from "@/features/profesional/layout/profesional-panel-sections";
import { ProfesionalPerfilDialog } from "@/features/profesional/perfil/ProfesionalPerfilDialog";
import { profesionalPanelService } from "@/features/profesional/services/profesional-panel.service";
import { PlanDialog } from "@/features/profesional/plan/PlanDialog";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { useI18n } from "@/i18n/I18nProvider";
import { getInitials } from "@/lib/get-initials";

type ProfesionalPanelChromeProps = {
  children: React.ReactNode;
};

const SIDEBAR_PINNED_KEY = "asoleg-profesional-sidebar-pinned";

function ProfesionalPanelFrame({ children }: ProfesionalPanelChromeProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { resumen, failed } = useProfesionalResumen();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  // La versión cambia al subir una foto nueva: la dirección es la misma y hay que recargarla
  const [photoVersion, setPhotoVersion] = useState(0);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    profesionalPanelService
      .getAccount()
      .then((account) => active && setPhotoUrl(account.fotoUrl))
      .catch(() => {
        // Sin foto se quedan las iniciales
      });
    return () => {
      active = false;
    };
  }, [photoVersion]);

  const approved = resumen?.lawyer.verified === true;
  const unread = useLawyerChatNotifications(approved);
  const canChangePlan =
    approved && resumen.planChangeEnabled && resumen.plan !== null && resumen.plan.name !== "enterprise";
  const current = PROFESIONAL_SECTIONS.find((section) => isWithin(pathname, section.href));

  const logout = () => {
    endServerSession("profesional");
    clearProfesionalSession();
    router.replace("/profesional");
  };

  // Entrar por la URL a una página bloqueada muestra el aviso en lugar de su contenido
  const renderContent = () => {
    if (!current?.requiresApproval || approved) return children;
    if (resumen) return <PendingApprovalNotice />;
    return (
      <p className={`text-body-md ${failed ? "text-error" : "text-on-surface-variant"}`}>
        {failed ? t.loadError : t.loading}
      </p>
    );
  };

  const menuItems = PROFESIONAL_SECTIONS.map((section) => ({
    href: section.href,
    label: t[section.labelKey],
    count: section.labelKey === "navMessages" ? unread : 0,
    icon: section.icon,
    lockedHint: section.requiresApproval && !approved ? t.navLockedHint : undefined,
  }));

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-surface">
      <PanelSidebar
        panelLabel={t.panelLabel}
        navLabel={t.sectionsNav}
        items={menuItems}
        pathname={pathname}
        storageKey={SIDEBAR_PINNED_KEY}
        mobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center gap-3 bg-primary-container px-4 py-3 text-on-primary lg:border-b lg:border-outline-variant/60 lg:bg-surface-container-lowest lg:px-8 lg:text-on-surface">
          <PanelMenuButton open={mobileNavOpen} onClick={() => setMobileNavOpen(true)} />
          <div className="min-w-0 flex-1">
            <p className="text-label-caps tracking-wide text-on-primary/70 lg:hidden">ASOLEG</p>
            {current ? (
              <div className="flex flex-col lg:flex-row lg:items-baseline lg:gap-3">
                <h1 className="shrink-0 font-display-lg text-headline-sm">{t[current.labelKey]}</h1>
                <p className="text-sm text-on-primary/70 lg:truncate lg:text-on-surface-variant/75">{t[current.introKey]}</p>
              </div>
            ) : null}
          </div>
          {approved ? (
            <span className={`hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-label-caps uppercase sm:flex ${verifiedToneClass}`}>
              <MaterialIcon name="verified" className="text-base" />
              {t.verifiedLawyer}
            </span>
          ) : null}
          <AccountMenu
            avatar={
              <PrivateMediaImage
                mediaUrl={photoUrl}
                getToken={getProfesionalToken}
                cacheKey={photoVersion}
                alt=""
                className="h-full w-full object-cover"
                fallback={getInitials(resumen?.lawyer.fullName ?? "")}
              />
            }
            avatarClassName="size-11 border border-outline-variant bg-surface-container-lowest text-primary hover:bg-surface-container"
            labels={{ menu: t.openAccount, profile: t.navProfile, language: dictionary.common.language, logout: t.logout, upgrade: t.upgradeMenu }}
            onProfile={() => setProfileOpen(true)}
            onUpgrade={canChangePlan ? () => setPlanOpen(true) : undefined}
            onLogout={logout}
          />
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className={`flex w-full flex-col gap-6 ${current?.fullHeight ? "h-full" : ""}`}>{renderContent()}</div>
        </main>
      </div>

      {profileOpen ? <ProfesionalPerfilDialog onClose={() => setProfileOpen(false)} onPhotoChange={() => setPhotoVersion(Date.now())} /> : null}
      {planOpen && resumen?.plan ? <PlanDialog currentPlan={resumen.plan.name} onClose={() => setPlanOpen(false)} /> : null}
    </div>
  );
}

/**
 * Estructura del portal del abogado: el mismo menú lateral plegable que el admin
 * y el título de la página en la barra superior.
 */
export function ProfesionalPanelChrome({ children }: ProfesionalPanelChromeProps) {
  return (
    <ProfesionalResumenProvider>
      <ProfesionalPanelFrame>{children}</ProfesionalPanelFrame>
    </ProfesionalResumenProvider>
  );
}
