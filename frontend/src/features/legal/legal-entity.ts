/**
 * Datos identificativos del responsable del sitio.
 * Es una demo: los datos fiscales y registrales son ficticios a propósito (ver `demoEntityData`).
 */
export const legalEntity = {
  brand: "ASOLEG",
  legalName: "ASOLEG S.L.",
  taxId: "demo",
  address: "dirección ficticia de demostración",
  mercantileRegistry: "sociedad ficticia sin inscripción registral",
  legalRepresentative: "persona ficticia de demostración",
  privacyEmail: "privacidad@example.com",
  supportEmail: "soporte@example.com",
  website: "https://example.com",
  odrUrl: "https://ec.europa.eu/consumers/odr",
  lastUpdatedEs: "24 de junio de 2026",
  lastUpdatedEn: "June 24, 2026",
} as const;

/** Proveedores y tecnologías reales usados por la plataforma (actualizar si cambia el stack) */
export const legalProviders = {
  hostingFrontend: "Vercel (alojamiento del frontend web)",
  hostingApi: "servidor de API propio (NestJS)",
  database: "PostgreSQL",
  auth: "autenticación propia con tokens JWT y contraseñas hasheadas mediante bcrypt",
  maps: "Leaflet y tiles de OpenStreetMap",
  fonts: "tipografías e iconos Material autoalojados en nuestro dominio (sin peticiones a Google Fonts en tiempo real)",
  analytics:
    "analítica interna almacenada en base de datos propia (sin Google Analytics en la fase actual)",
  email:
    "pendiente de activar en producción; se informará del proveedor (p. ej. Resend o SendGrid) antes de su uso",
  payments:
    "no activo en la fase beta; cuando se activen planes de pago se informará del proveedor (p. ej. Stripe)",
} as const;

/** Datos ficticios por idioma: así la página en inglés no mezcla texto en castellano. */
const demoEntityData: Record<"es" | "en", Record<string, string>> = {
  es: {
    "{taxId}": legalEntity.taxId,
    "{address}": legalEntity.address,
    "{mercantileRegistry}": legalEntity.mercantileRegistry,
    "{legalRepresentative}": legalEntity.legalRepresentative,
  },
  en: {
    "{taxId}": "demo",
    "{address}": "fictitious demo address",
    "{mercantileRegistry}": "a fictitious company with no commercial registration",
    "{legalRepresentative}": "a fictitious demo person",
  },
};

const replacements: Record<string, string> = {
  "{brand}": legalEntity.brand,
  "{legalName}": legalEntity.legalName,
  "{privacyEmail}": legalEntity.privacyEmail,
  "{supportEmail}": legalEntity.supportEmail,
  "{website}": legalEntity.website,
  "{lastUpdatedEs}": legalEntity.lastUpdatedEs,
  "{lastUpdatedEn}": legalEntity.lastUpdatedEn,
  "{hostingFrontend}": legalProviders.hostingFrontend,
  "{hostingApi}": legalProviders.hostingApi,
  "{database}": legalProviders.database,
  "{auth}": legalProviders.auth,
  "{maps}": legalProviders.maps,
  "{fonts}": legalProviders.fonts,
  "{analytics}": legalProviders.analytics,
  "{emailProvider}": legalProviders.email,
  "{paymentsProvider}": legalProviders.payments,
};

/** Sustituye marcadores de entidad en textos legales del diccionario */
export function formatLegalText(text: string, locale: "es" | "en" = "es"): string {
  let result = text;
  for (const [key, value] of Object.entries({ ...replacements, ...demoEntityData[locale] })) {
    result = result.split(key).join(value);
  }
  return result;
}

/** Marcador en párrafos legales para insertar enlace a la política de cookies */
export const LEGAL_COOKIES_LINK_MARKER = "{{cookiesLink}}";

/** Marcador para párrafos que deben mostrarse como aviso destacado */
export const LEGAL_HIGHLIGHT_MARKER = "{{highlight}}";

/** Marcador para enlace a la plataforma ODR de la UE */
export const LEGAL_ODR_LINK_MARKER = "{{odrLink}}";
