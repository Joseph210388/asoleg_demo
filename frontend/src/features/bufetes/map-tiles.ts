/** Tamaño en píxeles de un mosaico estándar de OpenStreetMap. */
export const TILE_SIZE = 256;

// La proyección Mercator no llega a los polos: por encima de estas latitudes el cálculo se dispara
const MAX_MERCATOR_LATITUDE = 85.05112878;

export type TilePosition = {
  tileX: number;
  tileY: number;
  /** Posición del punto dentro de su mosaico, en píxeles (0 a TILE_SIZE). */
  offsetX: number;
  offsetY: number;
};

/**
 * Convierte coordenadas en el mosaico que las contiene y en la posición exacta dentro de él.
 * Hace falta para centrar la captura en el despacho y colocar el pin.
 */
export function latLngToTile(lat: number, lng: number, zoom: number): TilePosition {
  const scale = 2 ** zoom;
  const clampedLat = Math.min(Math.max(lat, -MAX_MERCATOR_LATITUDE), MAX_MERCATOR_LATITUDE);
  const latRadians = (clampedLat * Math.PI) / 180;

  const worldX = ((lng + 180) / 360) * scale;
  const worldY = ((1 - Math.log(Math.tan(latRadians) + 1 / Math.cos(latRadians)) / Math.PI) / 2) * scale;

  const tileX = Math.floor(worldX);
  const tileY = Math.floor(worldY);
  return {
    tileX,
    tileY,
    offsetX: (worldX - tileX) * TILE_SIZE,
    offsetY: (worldY - tileY) * TILE_SIZE,
  };
}
