/**
 * Gestión de consentimiento de cookies (LSSI / ePrivacy).
 * Las categorías no esenciales solo se activan tras elección del usuario.
 */

export const COOKIE_CONSENT_STORAGE_KEY = "asoleg-cookie-consent";
export const COOKIE_CONSENT_VERSION = 1;

export type CookieConsentCategories = {
  /** Siempre activa; no se puede desactivar */
  necessary: true;
  functional: boolean;
  thirdParty: boolean;
};

export type CookieConsentState = CookieConsentCategories & {
  version: number;
  updatedAt: string;
};

export type CookieConsentChoice = "all" | "necessary" | "custom";

const CONSENT_EVENT = "asoleg-cookie-consent-changed";

function defaultConsent(): CookieConsentState {
  return {
    version: COOKIE_CONSENT_VERSION,
    updatedAt: new Date().toISOString(),
    necessary: true,
    functional: false,
    thirdParty: false,
  };
}

export function readCookieConsent(): CookieConsentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CookieConsentState;
    if (parsed.version !== COOKIE_CONSENT_VERSION) return null;
    return {
      ...parsed,
      necessary: true,
    };
  } catch {
    return null;
  }
}

export function hasCookieConsentChoice(): boolean {
  return readCookieConsent() !== null;
}

export function hasFunctionalConsent(): boolean {
  return readCookieConsent()?.functional === true;
}

export function hasThirdPartyConsent(): boolean {
  return readCookieConsent()?.thirdParty === true;
}

function notifyConsentChange(): void {
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

function persistConsent(categories: CookieConsentCategories): CookieConsentState {
  const next: CookieConsentState = {
    version: COOKIE_CONSENT_VERSION,
    updatedAt: new Date().toISOString(),
    necessary: true,
    functional: categories.functional,
    thirdParty: categories.thirdParty,
  };
  window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(next));
  notifyConsentChange();
  return next;
}

/** Limpia almacenamiento funcional al revocar consentimiento */
function clearFunctionalStorage(): void {
  window.localStorage.removeItem("asoleg-locale");
  const prefixes = ["asoleg.bufete-favorites", "asoleg.saved-searches"];
  for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
    const key = window.localStorage.key(index);
    if (!key) continue;
    const shouldRemove = prefixes.some(
      (prefix) => key === prefix || key.startsWith(`${prefix}.`),
    );
    if (shouldRemove) {
      window.localStorage.removeItem(key);
    }
  }
  window.dispatchEvent(new Event("asoleg-favorites-changed"));
  window.dispatchEvent(new Event("asoleg-saved-searches-changed"));
  window.dispatchEvent(new CustomEvent("asoleg-locale-change", { detail: null }));
}

export function saveCookieConsent(
  categories: CookieConsentCategories,
  options?: { clearRevoked?: boolean },
): CookieConsentState {
  const previous = readCookieConsent();
  const next = persistConsent(categories);

  const revokedFunctional =
    previous?.functional === true && categories.functional === false;
  if (revokedFunctional || options?.clearRevoked) {
    clearFunctionalStorage();
  }

  return next;
}

export function acceptAllCookies(): CookieConsentState {
  return saveCookieConsent({
    necessary: true,
    functional: true,
    thirdParty: true,
  });
}

export function rejectOptionalCookies(): CookieConsentState {
  return saveCookieConsent(
    { necessary: true, functional: false, thirdParty: false },
    { clearRevoked: true },
  );
}

export function subscribeCookieConsent(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => listener();
  window.addEventListener(CONSENT_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(CONSENT_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function openCookiePreferencesEvent(): void {
  window.dispatchEvent(new Event("asoleg-open-cookie-preferences"));
}

export function subscribeOpenCookiePreferences(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => listener();
  window.addEventListener("asoleg-open-cookie-preferences", handler);
  return () => window.removeEventListener("asoleg-open-cookie-preferences", handler);
}
