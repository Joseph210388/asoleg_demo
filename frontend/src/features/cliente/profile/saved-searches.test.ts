import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Sesión simulada: así probamos solo las llamadas a la API de búsquedas guardadas
const sessionState = vi.hoisted(() => ({ token: "token-cliente" as string | null }));

vi.mock("@/features/auth/cliente/cliente-session", () => ({
  getClienteToken: () => sessionState.token,
  clienteApiHeaders: () => ({ "Content-Type": "application/json", Authorization: "Bearer token-cliente" }),
}));

vi.mock("@/features/auth/shared/public-api", () => ({
  getPublicApiBase: () => "/api",
}));

import {
  buildSavedSearchHref,
  createSavedSearch,
  deleteSavedSearch,
  fetchSavedSearches,
  type SavedSearch,
} from "./saved-searches";

const savedSearch: SavedSearch = {
  id: 5,
  ubicacion: "Valencia",
  categoriaId: 3,
  categoriaLabel: "Laboral",
  createdAt: "2026-12-12T10:00:00.000Z",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("búsquedas guardadas (API)", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    sessionState.token = "token-cliente";
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sin sesión no llama al servidor y devuelve lista vacía", async () => {
    sessionState.token = null;
    await expect(fetchSavedSearches("es")).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("lista solo las búsquedas del usuario en su idioma", async () => {
    fetchMock.mockResolvedValue(jsonResponse([savedSearch]));

    const items = await fetchSavedSearches("en");

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/busquedas-guardadas?lang=en",
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: "Bearer token-cliente" }) }),
    );
    expect(items).toEqual([savedSearch]);
  });

  it("guarda la zona y la especialidad elegida", async () => {
    fetchMock.mockResolvedValue(jsonResponse(savedSearch, 201));

    const result = await createSavedSearch({ ubicacion: "Valencia", categoriaId: 3 }, "es");

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({ ubicacion: "Valencia", categoriaId: 3 });
    expect(result).toEqual({ ok: true, data: savedSearch });
  });

  it("devuelve el código HTTP cuando se alcanza el límite (el texto lo pone el idioma activo)", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Solo puedes guardar hasta 20 búsquedas." }, 409));

    const result = await createSavedSearch({ ubicacion: "Madrid", categoriaId: null }, "es");

    expect(result).toEqual({ ok: false, status: 409 });
  });

  it("borra con DELETE sobre la búsqueda indicada", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    const result = await deleteSavedSearch(5);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/busquedas-guardadas/5",
      expect.objectContaining({ method: "DELETE" }),
    );
    expect(result).toEqual({ ok: true });
  });

  it("informa del fallo si la búsqueda ya no existe", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Búsqueda guardada no encontrada" }, 404));

    const result = await deleteSavedSearch(99);

    expect(result).toEqual({ ok: false, status: 404 });
  });

  it("construye el enlace de búsqueda con ubicación y categoría", () => {
    expect(buildSavedSearchHref(savedSearch)).toBe("/busqueda?ubicacion=Valencia&categoria=3");
  });
});
