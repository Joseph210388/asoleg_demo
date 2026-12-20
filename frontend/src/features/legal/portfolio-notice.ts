/**
 * Estado del aviso de primera visita («proyecto de portfolio»).
 * Lo comparten el popup y el banner de cookies, que espera a que el aviso se cierre.
 */

const NOTICE_STORAGE_KEY = "asoleg-portfolio-notice";
const NOTICE_EVENT = "asoleg-portfolio-notice-seen";

// Respaldo por si el navegador bloquea el almacenamiento: el aviso no se repite en esta sesión de la página
let seenInMemory = false;

export function hasSeenPortfolioNotice(): boolean {
  if (seenInMemory) return true;
  try {
    return window.localStorage.getItem(NOTICE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markPortfolioNoticeSeen(): void {
  seenInMemory = true;
  try {
    window.localStorage.setItem(NOTICE_STORAGE_KEY, "1");
  } catch {
    // Sin almacenamiento: el aviso volverá a salir en la próxima visita, sin más consecuencias
  }
  window.dispatchEvent(new Event(NOTICE_EVENT));
}

export function subscribePortfolioNotice(callback: () => void): () => void {
  window.addEventListener(NOTICE_EVENT, callback);
  return () => window.removeEventListener(NOTICE_EVENT, callback);
}
