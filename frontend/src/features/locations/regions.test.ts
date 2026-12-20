import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveRegion } from "./regions";

vi.mock("@/features/auth/shared/public-api", () => ({ getPublicApiBase: () => "http://api" }));

const places = (type: string, names: string[]) => names.map((name) => ({ name, nameEn: name, type }));

describe("resolveRegion: nombres del mapa a los de la lista", () => {
  vi.stubGlobal("fetch", async (url: string) => ({
    ok: true,
    json: async () =>
      url.includes("scope=provincia")
        ? places("provincia", ["Asturias", "Balears, Illes", "Araba", "León", "Navarra", "Coruña, A", "Bizkaia"])
        : places("municipio", ["Oviedo", "Gijón", "Palma", "Coruña, A", "Vitoria-Gasteiz", "Bilbao"]),
  }));
  afterEach(() => vi.clearAllMocks());

  it.each([
    ["Principado de Asturias", "Uviéu / Oviedo", { province: "Asturias", town: "Oviedo" }],
    ["Illes Balears", "Palma", { province: "Balears, Illes", town: "Palma" }],
    ["Araba/Álava", "gijon", { province: "Araba", town: "Gijón" }],
    ["Comunidad Foral de Navarra", "Oviedo", { province: "Navarra", town: "Oviedo" }],
    ["Castilla y León", "Oviedo", { province: "", town: "" }],
    ["Islas Baleares", "Palma", { province: "Balears, Illes", town: "Palma" }],
    ["La Coruña", "La Coruña", { province: "Coruña, A", town: "Coruña, A" }],
    ["Álava", "Vitoria", { province: "Araba", town: "Vitoria-Gasteiz" }],
    ["Vizcaya", "Bilbao", { province: "Bizkaia", town: "Bilbao" }],
    ["Provincia inventada", "Oviedo", { province: "", town: "" }],
  ])("%s / %s", async (province, town, expected) => {
    expect(await resolveRegion(province, town)).toEqual(expected);
  });
});
