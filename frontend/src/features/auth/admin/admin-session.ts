import { bearerJsonHeaders } from "../shared/bearer-headers";
import { AUTH_PORTAL_KEYS } from "../shared/portals";
import {
  clearPortalToken,
  readPortalToken,
  writePortalToken,
} from "../shared/token-storage";

/** Clave exportada por compatibilidad con código que ya importaba el nombre explícito */
export const ADMIN_TOKEN_STORAGE_KEY = AUTH_PORTAL_KEYS.admin;

const ADMIN_REMEMBER_KEY = "asoleg-admin-remember";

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

export function isAdminRememberEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(ADMIN_REMEMBER_KEY) === "1";
}

function setAdminRememberEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  if (enabled) {
    localStorage.setItem(ADMIN_REMEMBER_KEY, "1");
    return;
  }
  localStorage.removeItem(ADMIN_REMEMBER_KEY);
}

export function getAdminToken(): string | null {
  const persist = isAdminRememberEnabled();
  const token = readPortalToken(AUTH_PORTAL_KEYS.admin, persist);
  if (!token) return null;
  if (isJwtExpired(token)) {
    clearAdminSession();
    return null;
  }
  return token;
}

export function setAdminToken(
  token: string,
  options?: { remember?: boolean },
): void {
  const remember = options?.remember === true;
  setAdminRememberEnabled(remember);
  writePortalToken(AUTH_PORTAL_KEYS.admin, token, remember);
}

export function clearAdminSession(): void {
  clearPortalToken(AUTH_PORTAL_KEYS.admin);
  setAdminRememberEnabled(false);
}

export function adminApiHeaders(): Record<string, string> {
  return bearerJsonHeaders(() => getAdminToken());
}

export { getPublicApiBase } from "../shared/public-api";
