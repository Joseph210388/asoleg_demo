import { describe, expect, it } from "vitest";
import { groupSeries, madridToday, resolveRange, type PeriodSelection } from "./period";

const range = (id: Exclude<PeriodSelection["id"], "custom">, today: string) => resolveRange({ id }, today);
const days = (desde: string, hasta: string) => ({ desde, hasta });

describe("resolveRange", () => {
  it.each([
    ["today", "2026-12-16", "2026-12-16", "2026-12-16"],
    ["yesterday", "2026-12-16", "2026-12-15", "2026-12-15"],
    ["yesterday", "2026-01-01", "2025-12-31", "2025-12-31"],
    ["yesterday", "2024-03-01", "2024-02-29", "2024-02-29"],
    ["lastWeek", "2026-12-16", "2026-12-07", "2026-12-13"],
    // En lunes y en domingo, los dos bordes de la semana
    ["lastWeek", "2026-12-14", "2026-12-07", "2026-12-13"],
    ["lastWeek", "2026-12-20", "2026-12-07", "2026-12-13"],
    // Semanas que contienen el cambio de hora de marzo y el de octubre
    ["lastWeek", "2026-03-30", "2026-03-23", "2026-03-29"],
    ["lastWeek", "2026-10-26", "2026-10-19", "2026-10-25"],
    ["lastMonth", "2026-12-16", "2026-11-01", "2026-11-30"],
    ["lastMonth", "2026-01-31", "2025-12-01", "2025-12-31"],
    ["lastMonth", "2026-03-31", "2026-02-01", "2026-02-28"],
    ["last3Months", "2026-12-16", "2026-09-16", "2026-12-16"],
    ["last3Months", "2026-05-31", "2026-02-28", "2026-05-31"],
    ["last3Months", "2024-05-31", "2024-02-29", "2024-05-31"],
    ["last6Months", "2026-03-15", "2025-09-15", "2026-03-15"],
    ["last6Months", "2026-10-31", "2026-04-30", "2026-10-31"],
    ["lastYear", "2026-01-01", "2025-01-01", "2025-12-31"],
    ["sameMonthLastYear", "2026-12-16", "2025-12-01", "2025-12-31"],
    ["sameMonthLastYear", "2025-02-10", "2024-02-01", "2024-02-29"],
    ["sameMonthLastYear", "2024-02-29", "2023-02-01", "2023-02-28"],
  ] as const)("%s con hoy %s", (id, today, desde, hasta) => {
    expect(range(id, today)).toEqual(days(desde, hasta));
  });

  it("sin filtro no hay fechas", () => {
    expect(range("all", "2026-12-16")).toBeNull();
  });

  it("el personalizado usa sus propias fechas", () => {
    expect(resolveRange({ id: "custom", desde: "2026-01-02", hasta: "2026-01-05" }, "2026-12-16")).toEqual(
      days("2026-01-02", "2026-01-05"),
    );
  });
});

describe("madridToday", () => {
  it.each([
    // Invierno: España va una hora por delante de UTC
    ["2026-12-15T22:59:00Z", "2026-12-15"],
    ["2026-12-15T23:00:00Z", "2026-12-16"],
    // Verano: dos horas
    ["2026-07-15T21:59:00Z", "2026-07-15"],
    ["2026-07-15T22:00:00Z", "2026-07-16"],
    ["2026-03-28T23:00:00Z", "2026-03-29"],
    ["2026-10-24T22:00:00Z", "2026-10-25"],
  ])("%s es %s", (instant, expected) => {
    expect(madridToday(new Date(instant))).toBe(expected);
  });
});

describe("groupSeries", () => {
  const series = (start: string, length: number) =>
    Array.from({ length }, (_, index) => ({
      fecha: new Date(Date.parse(start) + index * 86_400_000).toISOString().slice(0, 10),
      abogado: 1,
      cliente: 2,
    }));

  it("por día hasta unos tres meses", () => {
    const { grouping, points } = groupSeries(series("2026-09-16", 92));
    expect(grouping).toBe("day");
    expect(points).toHaveLength(92);
  });

  it("por semana natural hasta unos seis meses, con los extremos parciales", () => {
    const { grouping, points } = groupSeries(series("2026-06-17", 183));
    expect(grouping).toBe("week");
    expect(points[0]).toEqual({ ...days("2026-06-17", "2026-06-21"), abogado: 5, cliente: 10 });
    expect(points[1]).toEqual({ ...days("2026-06-22", "2026-06-28"), abogado: 7, cliente: 14 });
    expect(points.at(-1)?.hasta).toBe("2026-12-16");
  });

  it("por mes en rangos largos, sin perder ningún alta", () => {
    const { grouping, points } = groupSeries(series("2025-01-01", 365));
    expect(grouping).toBe("month");
    expect(points).toHaveLength(12);
    expect(points[1]).toEqual({ ...days("2025-02-01", "2025-02-28"), abogado: 28, cliente: 56 });
    expect(points.reduce((total, point) => total + point.abogado, 0)).toBe(365);
  });

  it("sin filas no hay puntos", () => {
    expect(groupSeries([]).points).toEqual([]);
  });
});
