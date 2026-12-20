import { describe, expect, it } from "vitest";
import {
  EMPTY_PREFERENCES,
  MAX_COLUMN_WIDTH,
  MIN_COLUMN_WIDTH,
  clampColumnWidth,
  moveColumn,
  parsePreferences,
  pickWidths,
  resolveHidden,
  resolveOrder,
  toggleHidden,
} from "./column-preferences";

const ids = ["name", "email", "city", "plan"];

describe("parsePreferences", () => {
  it.each([null, "", "{roto", "null", "3", '"texto"'])("devuelve vacío con %s", (raw) => {
    expect(parsePreferences(raw)).toEqual(EMPTY_PREFERENCES);
  });

  it("rescata los campos válidos y descarta el resto", () => {
    const raw = JSON.stringify({ order: ["a", 3, "a", "b"], hidden: "x", widths: { a: 120, b: "ancho", c: -5 } });
    expect(parsePreferences(raw)).toEqual({ order: ["a", "b"], hidden: [], widths: { a: 120 } });
  });
});

describe("resolveOrder", () => {
  it("sin nada guardado respeta el orden del código", () => {
    expect(resolveOrder(ids, [])).toEqual(ids);
  });

  it("aplica el orden guardado", () => {
    expect(resolveOrder(ids, ["plan", "city", "email", "name"])).toEqual(["plan", "city", "email", "name"]);
  });

  it("descarta columnas eliminadas", () => {
    expect(resolveOrder(ids, ["old", "plan", "name", "email", "city"])).toEqual(["plan", "name", "email", "city"]);
  });

  it("coloca una columna nueva detrás de su predecesora", () => {
    expect(resolveOrder(ids, ["plan", "name", "city"])).toEqual(["plan", "name", "email", "city"]);
  });

  it("coloca al principio una columna nueva que es la primera", () => {
    expect(resolveOrder(ids, ["city", "email", "plan"])).toEqual(["name", "city", "email", "plan"]);
  });
});

describe("visibilidad", () => {
  it("ignora ocultas que ya no existen", () => {
    expect(resolveHidden(ids, ["old", "city"])).toEqual(["city"]);
  });

  it("muestra todas si lo guardado las ocultaría todas", () => {
    expect(resolveHidden(ids, [...ids])).toEqual([]);
  });

  it("alterna una columna", () => {
    expect(toggleHidden(ids, [], "city")).toEqual(["city"]);
    expect(toggleHidden(ids, ["city"], "city")).toEqual([]);
  });

  it("no oculta la última visible", () => {
    expect(toggleHidden(ids, ["name", "email", "city"], "plan")).toEqual(["name", "email", "city"]);
  });
});

describe("columnas bloqueadas", () => {
  it("ignora una oculta guardada si ahora está bloqueada", () => {
    expect(resolveHidden(ids, ["name", "city"], ["name"])).toEqual(["city"]);
  });

  it("no deja ocultar una bloqueada", () => {
    expect(toggleHidden(ids, ["city"], "name", ["name"])).toEqual(["city"]);
  });
});

describe("pickWidths", () => {
  it("descarta anchos guardados de acciones y de columnas sin título", () => {
    expect(pickWidths({ actions: 40, foto: 30, name: 200 }, ids)).toEqual({ name: 200 });
  });
});

describe("moveColumn", () => {
  it("mueve hacia delante y hacia atrás", () => {
    expect(moveColumn(ids, "name", "city")).toEqual(["email", "city", "name", "plan"]);
    expect(moveColumn(ids, "plan", "email")).toEqual(["name", "plan", "email", "city"]);
  });

  it("no cambia nada con ids desconocidos (p. ej. acciones)", () => {
    expect(moveColumn(ids, "actions", "name")).toEqual(ids);
    expect(moveColumn(ids, "name", "actions")).toEqual(ids);
  });
});

describe("clampColumnWidth", () => {
  it("acota entre el mínimo y el máximo y redondea", () => {
    expect(clampColumnWidth(10)).toBe(MIN_COLUMN_WIDTH);
    expect(clampColumnWidth(99999)).toBe(MAX_COLUMN_WIDTH);
    expect(clampColumnWidth(150.6)).toBe(151);
  });

  it("no baja de lo que ocupa el título, ni en anchos ya guardados", () => {
    expect(clampColumnWidth(90, 132)).toBe(132);
    expect(clampColumnWidth(200, 132)).toBe(200);
  });

  it("un título más ancho que el máximo manda sobre el máximo", () => {
    expect(clampColumnWidth(99999, MAX_COLUMN_WIDTH + 40)).toBe(MAX_COLUMN_WIDTH + 40);
  });
});
