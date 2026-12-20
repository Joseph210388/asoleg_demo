import { describe, expect, it } from "vitest";
import { TILE_SIZE, latLngToTile } from "./map-tiles";

describe("latLngToTile", () => {
  it("el origen (0, 0) cae en el centro exacto del mundo a zoom 1", () => {
    const position = latLngToTile(0, 0, 1);
    expect(position.tileX).toBe(1);
    expect(position.tileY).toBe(1);
    expect(position.offsetX).toBeCloseTo(0);
    expect(position.offsetY).toBeCloseTo(0);
  });

  it("el desplazamiento dentro del mosaico siempre está entre 0 y el tamaño del mosaico", () => {
    const position = latLngToTile(40.4168, -3.7038, 15);
    expect(position.offsetX).toBeGreaterThanOrEqual(0);
    expect(position.offsetX).toBeLessThan(TILE_SIZE);
    expect(position.offsetY).toBeGreaterThanOrEqual(0);
    expect(position.offsetY).toBeLessThan(TILE_SIZE);
  });

  it("al norte y al oeste los índices de mosaico son menores", () => {
    const madrid = latLngToTile(40.4168, -3.7038, 12);
    const seville = latLngToTile(37.3891, -5.9845, 12);
    expect(seville.tileY).toBeGreaterThan(madrid.tileY);
    expect(seville.tileX).toBeLessThan(madrid.tileX);
  });

  it("no revienta con latitudes extremas", () => {
    const position = latLngToTile(89.9, 0, 5);
    expect(Number.isFinite(position.tileY)).toBe(true);
  });
});
