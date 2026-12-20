import { clearAdminSession, getAdminToken } from "@/features/auth/admin/admin-session";
import { clearClienteSession, getClienteToken } from "@/features/auth/cliente/cliente-session";
import { clearProfesionalSession, getProfesionalToken } from "@/features/auth/profesional/profesional-session";
import { AUTH_PORTAL_KEYS, AUTH_PORTAL_LOGIN_PATHS, type AuthPortalId } from "./portals";
import { getPublicApiBase } from "./public-api";

/** Debe coincidir con SESSION_REVOKED_CODE del backend. */
const SESSION_REVOKED_CODE = "SESSION_REVOKED";

type PortalSession = {
  getToken: () => string | null;
  clear: () => void;
  /** Páginas del portal que se ven sin sesión: estando en ellas no hay que ir al login. */
  publicPaths: string[];
};

const sessions: Record<AuthPortalId, PortalSession> = {
  admin: { getToken: getAdminToken, clear: clearAdminSession, publicPaths: [] },
  profesional: {
    getToken: getProfesionalToken,
    clear: clearProfesionalSession,
    publicPaths: ["/profesional/activar", "/profesional/registro"],
  },
  cliente: { getToken: getClienteToken, clear: clearClienteSession, publicPaths: ["/cliente/registro"] },
};

function findPortal(token: string): AuthPortalId | null {
  const portals = Object.keys(sessions) as AuthPortalId[];
  return portals.find((portal) => sessions[portal].getToken() === token) ?? null;
}

function bearerToken(headers: HeadersInit | undefined): string | null {
  const value = new Headers(headers).get("Authorization");
  return value?.startsWith("Bearer ") ? value.slice(7) : null;
}

/**
 * Pide al servidor que invalide las sesiones de la cuenta. No se espera la respuesta: salir de la
 * pantalla no debe depender de la red. `keepalive` deja terminar la petición aunque se navegue.
 */
export function endServerSession(portal: AuthPortalId): void {
  const token = sessions[portal].getToken();
  if (!token) return;
  void fetch(`${getPublicApiBase()}/auth/logout`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    keepalive: true,
  }).catch(() => undefined);
}

/**
 * Cambiar la contraseña o el correo revoca el token en uso y el servidor devuelve otro: se guarda
 * donde estaba el anterior. El portal se deduce del token, así no se toca el de otro rol.
 */
export function adoptRenewedToken(requestHeaders: HeadersInit, body: unknown): void {
  const renewed = (body as { access_token?: unknown } | null)?.access_token;
  const previous = bearerToken(requestHeaders);
  if (typeof renewed !== "string" || !previous) return;
  const portal = findPortal(previous);
  if (!portal) return;
  const key = AUTH_PORTAL_KEYS[portal];
  for (const storage of [sessionStorage, localStorage]) {
    if (storage.getItem(key) === previous) storage.setItem(key, renewed);
  }
}

/**
 * Cierra en el navegador la sesión cuyo token ha rechazado el servidor y devuelve a qué login hay
 * que ir, o null si no hay que moverse. Solo actúa si ese token sigue guardado: así una respuesta
 * atrasada no cierra una sesión nueva ni la de otro rol, y no puede haber bucles de redirección.
 */
export function dropRevokedSession(token: string, pathname: string): string | null {
  const portal = findPortal(token);
  if (!portal) return null;
  sessions[portal].clear();
  const loginPath = AUTH_PORTAL_LOGIN_PATHS[portal];
  const inPrivatePage = pathname.startsWith(`${loginPath}/`) && !sessions[portal].publicPaths.includes(pathname);
  return inPrivatePage ? loginPath : null;
}

async function isRevokedResponse(response: Response): Promise<boolean> {
  if (response.status !== 401) return false;
  const body = (await response.clone().json().catch(() => null)) as { code?: unknown } | null;
  return body?.code === SESSION_REVOKED_CODE;
}

let installed = false;

/**
 * Vigila las respuestas de la API en un único punto: las pantallas llaman a `fetch` por su cuenta
 * y repetir la comprobación en cada una dejaría huecos.
 */
export function installSessionRevocationListener(): void {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const response = await nativeFetch(input, init);
    const token = bearerToken(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    if (token && (await isRevokedResponse(response))) {
      const loginPath = dropRevokedSession(token, window.location.pathname);
      if (loginPath) window.location.replace(loginPath);
    }
    return response;
  };
}
