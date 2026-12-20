import type { Dictionary } from "@/i18n/dictionaries";

export type ProfesionalTextKey = keyof Dictionary["professional"];

export type ProfesionalSection = {
  href: `/profesional/${string}`;
  icon: string;
  labelKey: ProfesionalTextKey;
  /** Texto pequeño que acompaña al título en la barra superior */
  introKey: ProfesionalTextKey;
  /** true: bloqueada hasta que un administrador apruebe al abogado */
  requiresApproval: boolean;
  /** true: la página ocupa todo el alto disponible y algo más de ancho (herramientas como el chat) */
  fullHeight?: boolean;
};

export const PROFESIONAL_FIRM_HREF = "/profesional/despacho";

/**
 * Páginas del portal del abogado. No hay sección de usuarios: el abogado solo gestiona
 * su propia cuenta y su despacho. El perfil es un popup, no una página.
 */
export const PROFESIONAL_SECTIONS: readonly ProfesionalSection[] = [
  { href: "/profesional/dashboard", icon: "dashboard", labelKey: "navDashboard", introKey: "dashboardIntro", requiresApproval: false },
  { href: PROFESIONAL_FIRM_HREF, icon: "business", labelKey: "navFirm", introKey: "firmIntro", requiresApproval: true },
  { href: "/profesional/mensajes", icon: "chat", labelKey: "navMessages", introKey: "messagesIntro", requiresApproval: true, fullHeight: true },
  { href: "/profesional/configuracion", icon: "settings", labelKey: "navConfig", introKey: "configIntro", requiresApproval: false },
];
