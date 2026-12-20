import { describe, expect, it } from "vitest";
import { belongsTo, matchOptions, pageOptions, renderableOptions } from "./filter-options";

const OPTIONS_BATCH = 15;

const option = (label: string) => ({ value: label, label });
const many = Array.from({ length: 5000 }, (_, index) => option(`Ciudad ${index}`));

describe("matchOptions", () => {
  const provinces = ["Ávila", "Cádiz", "León"].map(option);

  it("sin búsqueda devuelve todas", () => {
    expect(matchOptions(provinces, "  ")).toEqual(provinces);
  });

  it("ignora acentos y mayúsculas", () => {
    expect(matchOptions(provinces, "CADIZ")).toEqual([option("Cádiz")]);
    expect(matchOptions(provinces, "avi")).toEqual([option("Ávila")]);
  });

  it("devuelve vacío si nada coincide", () => {
    expect(matchOptions(provinces, "xyz")).toEqual([]);
  });
});

describe("renderableOptions", () => {
  it("solo pinta una tanda aunque haya miles", () => {
    expect(renderableOptions(many, [], OPTIONS_BATCH)).toHaveLength(OPTIONS_BATCH);
  });

  it("crece con el límite", () => {
    expect(renderableOptions(many, [], OPTIONS_BATCH * 2)).toHaveLength(OPTIONS_BATCH * 2);
  });

  it("pone delante las marcadas que quedan fuera de la tanda", () => {
    const shown = renderableOptions(many, ["Ciudad 4000"], OPTIONS_BATCH);
    expect(shown[0]?.value).toBe("Ciudad 4000");
    expect(shown).toHaveLength(OPTIONS_BATCH + 1);
  });

  it("no duplica ni mueve las marcadas que ya están dentro", () => {
    expect(renderableOptions(many, ["Ciudad 3"], OPTIONS_BATCH)).toEqual(many.slice(0, OPTIONS_BATCH));
  });

  it("no inventa marcadas que la búsqueda ha dejado fuera", () => {
    expect(renderableOptions([option("León")], ["Cádiz"], OPTIONS_BATCH)).toEqual([option("León")]);
  });
});

describe("belongsTo", () => {
  const mieres = { ...option("Mieres"), groups: ["Asturias", "Girona"] };

  it("sin provincias marcadas vale cualquiera", () => {
    expect(belongsTo(mieres, [])).toBe(true);
  });

  it("un homónimo vale si cualquiera de sus provincias está marcada", () => {
    expect(belongsTo(mieres, ["Girona"])).toBe(true);
    expect(belongsTo(mieres, ["León"])).toBe(false);
  });
});

describe("pageOptions", () => {
  it("corta la página pedida e indica si quedan más", () => {
    expect(pageOptions(many, { query: "", offset: 10, limit: 10 })).toEqual({ options: many.slice(10, 20), hasMore: true });
    expect(pageOptions(many, { query: "", offset: 4990, limit: 10 }).hasMore).toBe(false);
  });

  it("pagina sobre lo que coincide con la búsqueda", () => {
    expect(pageOptions(many, { query: "ciudad 4999", offset: 0, limit: 10 })).toEqual({ options: [option("Ciudad 4999")], hasMore: false });
  });
});
