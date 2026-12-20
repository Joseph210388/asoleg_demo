import { clienteApiHeaders, getClienteToken, getClienteUserId } from "@/features/auth/cliente/cliente-session";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { toastService } from "@/lib/toast.service";

/**
 * Favoritos del cliente guardados en el servidor.
 * La UI trabaja sobre una copia en memoria: el cambio se ve al instante y se envía a la API en segundo plano.
 * Si el servidor rechaza el cambio, se deshace y se avisa con un toast.
 */

const CHANGE_EVENT = "asoleg-favorites-changed";
const LEGACY_STORAGE_KEY = "asoleg.bufete-favorites";
const PENDING_FAVORITE_KEY = "asoleg.pending-favorite-bufete-id";

let favoriteIds = new Set<number>();
let loadedForUserId: number | null = null;
let loadingForUserId: number | null = null;
// Se cambia desde el proveedor de idioma para que el aviso salga en el idioma activo
let saveErrorMessage = "No se pudo guardar el favorito.";

export function setFavoriteSaveErrorMessage(message: string): void {
  saveErrorMessage = message;
}

function notifyChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function resetFavorites(): void {
  favoriteIds = new Set<number>();
  loadedForUserId = null;
}

function favoritesUrl(path = ""): string | null {
  const base = getPublicApiBase();
  return base ? `${base}/favoritos${path}` : null;
}

async function fetchServerFavoriteIds(): Promise<number[] | null> {
  const url = favoritesUrl();
  if (!url) return null;
  const res = await fetch(url, { headers: clienteApiHeaders() });
  if (!res.ok) return null;
  return (await res.json()) as number[];
}

/**
 * Favoritos guardados en el navegador antes de esta versión: se suben una vez al servidor
 * y se borran de local para no volver a importarlos.
 */
async function importLegacyFavorites(userId: number): Promise<void> {
  if (typeof window === "undefined") return;
  const legacyKey = `${LEGACY_STORAGE_KEY}.${userId}`;
  const raw = window.localStorage.getItem(legacyKey);
  if (!raw) return;

  const ids = (() => {
    try {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === "number") : [];
    } catch {
      return [];
    }
  })();

  const url = favoritesUrl("/importar");
  if (ids.length > 0 && url) {
    const res = await fetch(url, {
      method: "POST",
      headers: clienteApiHeaders(),
      body: JSON.stringify({ bufeteIds: ids }),
    });
    if (!res.ok) return; // Se reintentará en la siguiente carga
  }
  window.localStorage.removeItem(legacyKey);
}

/** Carga los favoritos del usuario logueado. Sin sesión deja la lista vacía. */
export async function loadFavoriteBufeteIds(): Promise<void> {
  const userId = getClienteUserId();
  if (userId == null || !getClienteToken()) {
    if (favoriteIds.size > 0 || loadedForUserId !== null) {
      resetFavorites();
      notifyChange();
    }
    return;
  }
  if (loadedForUserId === userId || loadingForUserId === userId) return;

  loadingForUserId = userId;
  try {
    // Si cambió el usuario, no mostramos los favoritos del anterior
    if (loadedForUserId !== userId) favoriteIds = new Set<number>();
    await importLegacyFavorites(userId);
    const ids = await fetchServerFavoriteIds();
    if (ids && getClienteUserId() === userId) {
      favoriteIds = new Set(ids);
      loadedForUserId = userId;
      notifyChange();
    }
  } catch {
    // Sin conexión: se mantiene lo que hubiera y se reintenta en la siguiente carga
  } finally {
    loadingForUserId = null;
  }
}

/** Suscribe a cambios y carga los favoritos al montar la pantalla (y tras cada cambio de sesión). */
export function subscribeFavoriteBufetes(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleSessionChange = () => {
    void loadFavoriteBufeteIds();
    listener();
  };
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("asoleg-cliente-session", handleSessionChange);
  void loadFavoriteBufeteIds();
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("asoleg-cliente-session", handleSessionChange);
  };
}

export function getFavoriteBufeteIds(): number[] {
  return Array.from(favoriteIds);
}

export function isFavoriteBufete(id: number): boolean {
  return favoriteIds.has(id);
}

/** Envía el cambio al servidor; si falla, deshace el cambio local y avisa. */
async function persistFavorite(id: number, added: boolean): Promise<void> {
  try {
    const res = added
      ? await fetch(favoritesUrl() ?? "", {
          method: "POST",
          headers: clienteApiHeaders(),
          body: JSON.stringify({ bufeteId: id }),
        })
      : await fetch(favoritesUrl(`/${id}`) ?? "", {
          method: "DELETE",
          headers: clienteApiHeaders(),
        });
    if (res.ok) return;
    throw new Error(`favorite-${res.status}`);
  } catch {
    if (added) favoriteIds.delete(id);
    else favoriteIds.add(id);
    notifyChange();
    toastService.error(saveErrorMessage);
  }
}

export function toggleFavoriteBufete(id: number): { ids: number[]; added: boolean } {
  if (getClienteUserId() == null) {
    return { ids: [], added: false };
  }

  const added = !favoriteIds.has(id);
  if (added) favoriteIds.add(id);
  else favoriteIds.delete(id);
  notifyChange();
  void persistFavorite(id, added);

  return { ids: Array.from(favoriteIds), added };
}

/** Guarda el bufete que el usuario quiso marcar antes de iniciar sesión */
export function setPendingFavoriteBufeteId(id: number): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(PENDING_FAVORITE_KEY, String(id));
}

export function clearPendingFavoriteBufeteId(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(PENDING_FAVORITE_KEY);
}

/** Tras login: aplica el favorito pendiente y devuelve el resultado */
export function consumeAndApplyPendingFavorite(): { ids: number[]; added: boolean } | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(PENDING_FAVORITE_KEY);
  if (!raw) return null;
  window.sessionStorage.removeItem(PENDING_FAVORITE_KEY);

  const id = parseInt(raw, 10);
  if (Number.isNaN(id) || getClienteUserId() == null) return null;

  if (favoriteIds.has(id)) {
    return { ids: Array.from(favoriteIds), added: false };
  }
  return toggleFavoriteBufete(id);
}
