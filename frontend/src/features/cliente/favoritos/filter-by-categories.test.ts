import { describe, expect, it } from "vitest";
import { filterByCategories } from "@/features/cliente/favoritos/filter-by-categories";
import type { BufeteMapMarker } from "@/models/bufete.model";

const firm = (id: number, categorias: string[]) =>
  ({ id, categoriaNombre: categorias[0] ?? null, categorias }) as BufeteMapMarker;

const markers = [
  firm(1, ["Derecho Inmobiliario", "Derecho Civil"]),
  firm(2, ["Derecho Laboral"]),
  firm(3, []),
];

describe("filterByCategories", () => {
  it("encuentra un despacho por una especialidad que no es la principal", () => {
    const result = filterByCategories(markers, ["derecho civil"]);
    expect(result.map((m) => m.id)).toEqual([1]);
    expect(result[0].categoriaNombre).toBe("Derecho Civil");
  });

  it("no filtra nada si no hay especialidades elegidas", () => {
    expect(filterByCategories(markers, [])).toBe(markers);
  });
});
