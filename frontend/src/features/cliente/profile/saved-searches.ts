import { clienteApiHeaders, getClienteToken } from "@/features/auth/cliente/cliente-session";
import { getPublicApiBase } from "@/features/auth/shared/public-api";

export type SavedSearch = {
  id: number;
  ubicacion: string;
  categoriaId: number | null;
  categoriaLabel: string | null;
  createdAt: string;
};

/**
 * Los fallos devuelven el código HTTP y no el texto del servidor: el mensaje se elige en el
 * diccionario del idioma activo. `status` es null si no hubo respuesta (red o sin sesión).
 */
export type SavedSearchResult =
  | { ok: true; data: SavedSearch }
  | { ok: false; status: number | null };

export type DeleteSavedSearchResult = { ok: true } | { ok: false; status: number | null };

/** Búsquedas guardadas del cliente logueado. Lista vacía si no hay sesión o falla la red. */
export async function fetchSavedSearches(locale: string): Promise<SavedSearch[]> {
  const base = getPublicApiBase();
  if (!base || !getClienteToken()) return [];
  try {
    const res = await fetch(`${base}/busquedas-guardadas?lang=${locale}`, {
      headers: clienteApiHeaders(),
    });
    if (!res.ok) return [];
    return (await res.json()) as SavedSearch[];
  } catch {
    return [];
  }
}

/** Guarda una búsqueda; el servidor devuelve la existente si ya estaba guardada. */
export async function createSavedSearch(
  input: { ubicacion: string; categoriaId: number | null },
  locale: string,
): Promise<SavedSearchResult> {
  const base = getPublicApiBase();
  if (!base || !getClienteToken()) return { ok: false, status: null };
  try {
    const res = await fetch(`${base}/busquedas-guardadas?lang=${locale}`, {
      method: "POST",
      headers: clienteApiHeaders(),
      body: JSON.stringify(input),
    });
    if (!res.ok) return { ok: false, status: res.status };
    return { ok: true, data: (await res.json()) as SavedSearch };
  } catch {
    return { ok: false, status: null };
  }
}

/** Borrado lógico en el servidor: la búsqueda deja de aparecer para el cliente. */
export async function deleteSavedSearch(id: number): Promise<DeleteSavedSearchResult> {
  const base = getPublicApiBase();
  if (!base || !getClienteToken()) return { ok: false, status: null };
  try {
    const res = await fetch(`${base}/busquedas-guardadas/${id}`, {
      method: "DELETE",
      headers: clienteApiHeaders(),
    });
    if (!res.ok) return { ok: false, status: res.status };
    return { ok: true };
  } catch {
    return { ok: false, status: null };
  }
}

export function buildSavedSearchHref(search: SavedSearch): string {
  const params = new URLSearchParams();
  params.set("ubicacion", search.ubicacion);
  if (search.categoriaId != null) {
    params.set("categoria", String(search.categoriaId));
  }
  return `/busqueda?${params.toString()}`;
}
