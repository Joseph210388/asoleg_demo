/**
 * Identificadores de portal: cada uno tiene su clave en sessionStorage y su ruta de login.
 * Amplía aquí cuando añadas flujos (p. ej. bufete) para no duplicar strings mágicos.
 */
export const AUTH_PORTAL_KEYS = {
  admin: "asoleg_admin_token",
  profesional: "asoleg_profesional_token",
  cliente: "asoleg_cliente_token",
} as const;

export type AuthPortalId = keyof typeof AUTH_PORTAL_KEYS;

export const AUTH_PORTAL_LOGIN_PATHS: Record<AuthPortalId, `/${string}`> = {
  admin: "/admin",
  profesional: "/profesional",
  cliente: "/cliente",
};
