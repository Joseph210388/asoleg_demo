/**
 * Acceso a sessionStorage / localStorage para tokens JWT por portal (solo en cliente).
 */

export function readSessionToken(key: string): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(key);
}

export function writeSessionToken(key: string, token: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(key, token);
}

export function clearSessionToken(key: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(key);
}

export function readPersistedToken(key: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(key);
}

export function writePersistedToken(key: string, token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, token);
}

export function clearPersistedToken(key: string): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(key);
}

/** Guarda el token en el almacén acorde a si la sesión debe persistir entre visitas */
export function writePortalToken(
  key: string,
  token: string,
  persist: boolean,
): void {
  if (persist) {
    writePersistedToken(key, token);
    clearSessionToken(key);
    return;
  }
  writeSessionToken(key, token);
  clearPersistedToken(key);
}

/** Lee el token del almacén indicado por la preferencia de persistencia */
export function readPortalToken(key: string, persist: boolean): string | null {
  return persist ? readPersistedToken(key) : readSessionToken(key);
}

/** Elimina el token de ambos almacenes (cierre de sesión) */
export function clearPortalToken(key: string): void {
  clearSessionToken(key);
  clearPersistedToken(key);
}
