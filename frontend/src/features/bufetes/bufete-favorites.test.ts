import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Sesión simulada: el usuario actual se cambia desde cada prueba
const sessionState = vi.hoisted(() => ({ userId: 1 as number | null, token: "token-cliente" as string | null }));
const toastMock = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));

vi.mock("@/features/auth/cliente/cliente-session", () => ({
  getClienteUserId: () => sessionState.userId,
  getClienteToken: () => sessionState.token,
  clienteApiHeaders: () => ({ "Content-Type": "application/json", Authorization: "Bearer token-cliente" }),
}));

vi.mock("@/features/auth/shared/public-api", () => ({
  getPublicApiBase: () => "/api",
}));

vi.mock("@/lib/toast.service", () => ({ toastService: toastMock }));


function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

type FavoritesModule = typeof import("./bufete-favorites");
let favorites: FavoritesModule;

/** Espera a que terminen las peticiones en segundo plano del módulo. */
async function flushRequests(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("favoritos de bufetes (API)", () => {
  const fetchMock = vi.fn();

  beforeEach(async () => {
    // Cada prueba parte de un módulo nuevo: el estado de favoritos no se arrastra entre pruebas
    vi.resetModules();
    favorites = await import("./bufete-favorites");
    sessionState.userId = 1;
    sessionState.token = "token-cliente";
    fetchMock.mockReset();
    toastMock.error.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    window.localStorage.clear();
    window.sessionStorage.clear();
    favorites.setFavoriteSaveErrorMessage("No se pudo guardar el favorito.");
    // Primera carga: el servidor no tiene favoritos y no hay datos locales que importar
    fetchMock.mockResolvedValueOnce(jsonResponse([]));
    await favorites.loadFavoriteBufeteIds();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sin sesión no hay favoritos y no se llama al servidor", async () => {
    sessionState.userId = null;
    sessionState.token = null;
    fetchMock.mockReset();

    await favorites.loadFavoriteBufeteIds();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(favorites.getFavoriteBufeteIds()).toEqual([]);
    expect(favorites.toggleFavoriteBufete(10)).toEqual({ ids: [], added: false });
  });

  it("carga los favoritos que devuelve el servidor", async () => {
    sessionState.userId = 2;
    fetchMock.mockResolvedValueOnce(jsonResponse([5, 7]));

    await favorites.loadFavoriteBufeteIds();

    expect(favorites.getFavoriteBufeteIds()).toEqual([5, 7]);
    expect(favorites.isFavoriteBufete(5)).toBe(true);
  });

  it("marcar un despacho lo añade al instante y envía el POST", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ bufeteId: 10, added: true }));

    const result = favorites.toggleFavoriteBufete(10);
    await flushRequests();

    expect(result).toEqual({ ids: [10], added: true });
    expect(favorites.isFavoriteBufete(10)).toBe(true);
    const [url, init] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1] as [string, RequestInit];
    expect(url).toBe("/api/favoritos");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({ bufeteId: 10 });
  });

  it("quitar un despacho envía el DELETE sobre ese id", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ bufeteId: 10, added: true }));
    favorites.toggleFavoriteBufete(10);
    await flushRequests();

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    const result = favorites.toggleFavoriteBufete(10);
    await flushRequests();

    expect(result).toEqual({ ids: [], added: false });
    const [url, init] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1] as [string, RequestInit];
    expect(url).toBe("/api/favoritos/10");
    expect(init.method).toBe("DELETE");
  });

  it("si el servidor rechaza el cambio, lo deshace y avisa", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: "Despacho no encontrado" }, 404));

    favorites.toggleFavoriteBufete(99);
    expect(favorites.isFavoriteBufete(99)).toBe(true);
    await flushRequests();

    expect(favorites.isFavoriteBufete(99)).toBe(false);
    expect(toastMock.error).toHaveBeenCalledWith("No se pudo guardar el favorito.");
  });

  it("si no hay conexión, también deshace el cambio y avisa", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    favorites.toggleFavoriteBufete(42);
    await flushRequests();

    expect(favorites.isFavoriteBufete(42)).toBe(false);
    expect(toastMock.error).toHaveBeenCalled();
  });

  it("sube una vez los favoritos guardados en el navegador y los borra de local", async () => {
    sessionState.userId = 3;
    window.localStorage.setItem("asoleg.bufete-favorites.3", JSON.stringify([4, 8]));
    fetchMock.mockResolvedValueOnce(jsonResponse({ imported: 2 })); // importar
    fetchMock.mockResolvedValueOnce(jsonResponse([4, 8])); // lista actualizada

    await favorites.loadFavoriteBufeteIds();

    const importCall = fetchMock.mock.calls.find((call) => String(call[0]).endsWith("/favoritos/importar"));
    expect(importCall).toBeDefined();
    expect(JSON.parse((importCall![1] as RequestInit).body as string)).toEqual({ bufeteIds: [4, 8] });
    expect(window.localStorage.getItem("asoleg.bufete-favorites.3")).toBeNull();
    expect(favorites.getFavoriteBufeteIds()).toEqual([4, 8]);
  });

  it("aplica el favorito pendiente tras iniciar sesión", async () => {
    favorites.setPendingFavoriteBufeteId(33);
    fetchMock.mockResolvedValueOnce(jsonResponse({ bufeteId: 33, added: true }));

    const result = favorites.consumeAndApplyPendingFavorite();
    await flushRequests();

    expect(result).toEqual({ ids: [33], added: true });
    expect(window.sessionStorage.getItem("asoleg.pending-favorite-bufete-id")).toBeNull();
  });
});
