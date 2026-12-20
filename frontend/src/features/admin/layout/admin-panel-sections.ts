import { normalizeText } from "@/lib/normalize-text";
import type { Dictionary } from "@/i18n/dictionaries";

type AdminSectionId = keyof Dictionary["admin"]["sections"];

type AdminSectionConfig = {
  id: AdminSectionId;
  href: `/admin/${string}`;
  icon:
    | "dashboard"
    | "settings"
    | "gavel"
    | "group"
    | "business"
    | "rate_review"
    | "badge"
    | "payments"
    | "receipt_long";
  keywords: readonly string[];
  /** Si false, no aparece en el menú lateral (sí puede usarse en redirects). */
  showInNav?: boolean;
};

export type ConfigSearchPanelId = "profile" | "smtp" | "plantillas" | "roles" | "planes";

type ConfigSearchItem = {
  id: ConfigSearchPanelId;
  title: string;
  keywords: readonly string[];
};

const ADMIN_SECTION_CONFIG: readonly AdminSectionConfig[] = [
  {
    id: "dashboard",
    href: "/admin/dashboard",
    icon: "dashboard",
    keywords: [
      "inicio",
      "home",
      "métricas",
      "metricas",
      "metrics",
      "resumen",
      "summary",
      "analytics",
      "gestión",
      "management",
    ],
  },
  {
    id: "abogados",
    href: "/admin/abogados",
    icon: "gavel",
    keywords: ["profesionales", "professionals", "colegiados", "lawyers", "abogado", "lawyer", "solicitudes", "altas", "pendientes", "aprobacion", "verificar", "applications", "verify"],
  },
  {
    id: "clientes",
    href: "/admin/clientes",
    icon: "group",
    keywords: ["usuarios", "users", "particulares", "clients", "cliente", "client"],
  },
  {
    id: "bufetes",
    href: "/admin/bufetes",
    icon: "business",
    keywords: ["despachos", "firms", "organizaciones", "organizations", "oficinas", "offices"],
  },
  {
    id: "cobros",
    href: "/admin/cobros",
    icon: "receipt_long",
    keywords: ["cobros", "facturas", "facturacion", "pagos", "billing", "charges", "invoices", "payments"],
  },
  {
    id: "reviews",
    href: "/admin/reviews",
    icon: "rate_review",
    keywords: ["opiniones", "reviews", "valoraciones", "ratings", "reseñas", "resenas"],
  },
  {
    id: "configuracion",
    href: "/admin/configuracion",
    icon: "settings",
    keywords: [
      "configuración",
      "configuracion",
      "settings",
      "ajustes",
      "general",
      "acceso",
      "access",
      "comercial",
      "commercial",
    ],
  },
  {
    id: "roles",
    href: "/admin/roles",
    icon: "badge",
    showInNav: false,
    keywords: ["roles", "permisos"],
  },
  {
    id: "planes",
    href: "/admin/planes",
    icon: "payments",
    showInNav: false,
    keywords: ["planes", "suscripciones"],
  },
] as const;

export type AdminPanelSection = AdminSectionConfig & { label: string };

export type AdminSectionIcon = AdminSectionConfig["icon"];

/** Icono Material de una sección del panel (mismo que el menú lateral). */
export function getAdminSectionIcon(id: AdminSectionId): AdminSectionIcon {
  const found = ADMIN_SECTION_CONFIG.find((section) => section.id === id);
  return found?.icon ?? "settings";
}

/** Iconos de los subapartados de Configuración (popups). */
export const CONFIG_PANEL_ICONS: Record<ConfigSearchPanelId, string> = {
  plantillas: "drafts",
  profile: "person",
  smtp: "mail",
  roles: "badge",
  planes: "payments",
};

/** Resultado de la búsqueda de secciones (puede ser ruta anidada). */
export type AdminSearchHit = {
  id: string;
  href: string;
  /** Texto visible, p. ej. «Configuración > Planes». */
  label: string;
};

export function getAdminPanelSections(admin: Dictionary["admin"]): AdminPanelSection[] {
  return ADMIN_SECTION_CONFIG.filter((section) => section.showInNav !== false).map(
    (section) => ({
      ...section,
      label: admin.sections[section.id],
    }),
  );
}

/** Subapartados de Configuración con títulos del diccionario activo. */
export function getConfigSearchItems(
  config: Dictionary["admin"]["config"],
): ConfigSearchItem[] {
  return [
    {
      id: "profile",
      title: config.profileTitle,
      keywords: ["perfil", "profile", "cuenta", "account", "foto", "avatar", "nombre", "name"],
    },
    {
      id: "smtp",
      title: config.smtpTitle,
      keywords: ["smtp", "correo", "email", "mail", "envio", "server", "servidor"],
    },
    {
      id: "roles",
      title: config.rolesTitle,
      keywords: ["roles", "rol", "permisos", "role", "permissions"],
    },
    {
      id: "planes",
      title: config.planesTitle,
      keywords: ["planes", "plan", "suscripciones", "suscripcion", "plans", "subscription"],
    },
  ];
}

function matchesQuery(normalizedQuery: string, ...parts: string[]): boolean {
  const haystack = normalizeText(parts.join(" "));
  return haystack.includes(normalizedQuery);
}

/** Filtra secciones y subapartados; en Configuración muestra la ruta (Settings > Plans). */
export function searchAdminPanelSections(
  query: string,
  sections: AdminPanelSection[],
  config: Dictionary["admin"]["config"],
): AdminSearchHit[] {
  const normalized = normalizeText(query);
  if (!normalized) return [];

  const hits: AdminSearchHit[] = [];
  const configSection = sections.find((section) => section.id === "configuracion");
  const configLabel = configSection?.label ?? config.groupGeneral;

  for (const item of getConfigSearchItems(config)) {
    if (matchesQuery(normalized, item.title, ...item.keywords)) {
      hits.push({
        id: `config-${item.id}`,
        href: `/admin/configuracion?panel=${item.id}`,
        label: `${configLabel} > ${item.title}`,
      });
    }
  }

  for (const section of sections) {
    if (!matchesQuery(normalized, section.label, ...section.keywords)) continue;
    hits.push({
      id: section.id,
      href: section.href,
      label: section.label,
    });
  }

  return hits;
}

/** Compatibilidad con sidebar y enlaces rápidos */
export const ADMIN_PANEL_SECTIONS = ADMIN_SECTION_CONFIG;
