import { bearerJsonHeaders } from "../shared/bearer-headers";
import { AUTH_PORTAL_KEYS } from "../shared/portals";
import {
  clearPortalToken,
  clearSessionToken,
  readPersistedToken,
  readSessionToken,
  writePersistedToken,
} from "../shared/token-storage";

export const CLIENTE_TOKEN_STORAGE_KEY = AUTH_PORTAL_KEYS.cliente;

function isJwtExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1] ?? "")) as {
      exp?: number;
    };
    if (typeof payload.exp !== "number") return true;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/** Migra tokens antiguos de sessionStorage (aislados por pestaña) a localStorage compartido */
function migrateLegacyClienteToken(): void {
  const key = AUTH_PORTAL_KEYS.cliente;
  const legacy = readSessionToken(key);
  if (!legacy) return;
  if (!readPersistedToken(key)) {
    writePersistedToken(key, legacy);
  }
  clearSessionToken(key);
}

function notifyClienteSessionChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("asoleg-cliente-session"));
}

export function getClienteToken(): string | null {
  migrateLegacyClienteToken();
  const token = readPersistedToken(AUTH_PORTAL_KEYS.cliente);
  if (!token) return null;
  if (isJwtExpired(token)) {
    clearClienteSession();
    return null;
  }
  return token;
}

/** ID numérico del usuario cliente autenticado (JWT sub). */
export function getClienteUserId(): number | null {
  const token = getClienteToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1] ?? "")) as { sub?: string };
    const id = parseInt(payload.sub ?? "", 10);
    return Number.isNaN(id) ? null : id;
  } catch {
    return null;
  }
}

export function setClienteToken(token: string): void {
  writePersistedToken(AUTH_PORTAL_KEYS.cliente, token);
  clearSessionToken(AUTH_PORTAL_KEYS.cliente);
  notifyClienteSessionChange();
}

export function clearClienteSession(): void {
  clearPortalToken(AUTH_PORTAL_KEYS.cliente);
  notifyClienteSessionChange();
}

export function clienteApiHeaders(): Record<string, string> {
  return bearerJsonHeaders(() => getClienteToken());
}
