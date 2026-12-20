import { bearerJsonHeaders } from "../shared/bearer-headers";
import { AUTH_PORTAL_KEYS } from "../shared/portals";
import {
  clearSessionToken,
  readSessionToken,
  writeSessionToken,
} from "../shared/token-storage";

export const PROFESIONAL_TOKEN_STORAGE_KEY = AUTH_PORTAL_KEYS.profesional;

export function getProfesionalToken(): string | null {
  return readSessionToken(AUTH_PORTAL_KEYS.profesional);
}

export function setProfesionalToken(token: string): void {
  writeSessionToken(AUTH_PORTAL_KEYS.profesional, token);
}

export function clearProfesionalSession(): void {
  clearSessionToken(AUTH_PORTAL_KEYS.profesional);
}

export function profesionalApiHeaders(): Record<string, string> {
  return bearerJsonHeaders(() => getProfesionalToken());
}
