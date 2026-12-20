import { beforeEach, describe, expect, it, vi } from "vitest";
import { adoptRenewedToken, dropRevokedSession, endServerSession } from "./session-revocation";
import { AUTH_PORTAL_KEYS } from "./portals";

/** Token con la forma justa para que los getters no lo den por caducado. */
function token(sub: string): string {
  return `h.${btoa(JSON.stringify({ sub, exp: Date.now() / 1000 + 3600 }))}.s`;
}

const admin = token("1");
const lawyer = token("2");
const client = token("3");

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  sessionStorage.setItem(AUTH_PORTAL_KEYS.admin, admin);
  sessionStorage.setItem(AUTH_PORTAL_KEYS.profesional, lawyer);
  localStorage.setItem(AUTH_PORTAL_KEYS.cliente, client);
});

describe("dropRevokedSession", () => {
  it.each([
    [admin, "/admin/dashboard", "/admin"],
    [admin, "/admin", null],
    [lawyer, "/profesional/dashboard", "/profesional"],
    [lawyer, "/profesional", null],
    [lawyer, "/profesional/activar", null],
    [client, "/cliente/perfil", "/cliente"],
    [client, "/busqueda", null],
  ])("con %s en %s lleva a %s", (revoked, path, expected) => {
    expect(dropRevokedSession(revoked, path)).toBe(expected);
  });

  it("solo cierra la sesión de esa cuenta", () => {
    dropRevokedSession(lawyer, "/profesional/dashboard");
    expect(sessionStorage.getItem(AUTH_PORTAL_KEYS.profesional)).toBeNull();
    expect(sessionStorage.getItem(AUTH_PORTAL_KEYS.admin)).toBe(admin);
    expect(localStorage.getItem(AUTH_PORTAL_KEYS.cliente)).toBe(client);
  });

  it("ignora un token que ya no es el guardado", () => {
    expect(dropRevokedSession(token("99"), "/admin/dashboard")).toBeNull();
    expect(sessionStorage.getItem(AUTH_PORTAL_KEYS.admin)).toBe(admin);
  });
});

describe("adoptRenewedToken", () => {
  it("sustituye el token usado en la petición, en su mismo almacén", () => {
    adoptRenewedToken({ Authorization: `Bearer ${client}` }, { access_token: "nuevo" });
    expect(localStorage.getItem(AUTH_PORTAL_KEYS.cliente)).toBe("nuevo");
    expect(sessionStorage.getItem(AUTH_PORTAL_KEYS.cliente)).toBeNull();
    expect(sessionStorage.getItem(AUTH_PORTAL_KEYS.admin)).toBe(admin);
  });

  it("no toca nada si la respuesta no trae token", () => {
    adoptRenewedToken({ Authorization: `Bearer ${lawyer}` }, { updated: true });
    expect(sessionStorage.getItem(AUTH_PORTAL_KEYS.profesional)).toBe(lawyer);
  });
});

describe("endServerSession", () => {
  it("llama al logout con el token de ese portal", () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response());
    vi.stubGlobal("fetch", fetchMock);
    endServerSession("profesional");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/logout",
      expect.objectContaining({ method: "POST", headers: { Authorization: `Bearer ${lawyer}` } }),
    );
    vi.unstubAllGlobals();
  });
});
