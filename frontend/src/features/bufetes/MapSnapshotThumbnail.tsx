import Image from "next/image";
import { TILE_SIZE, latLngToTile } from "@/features/bufetes/map-tiles";

const DEFAULT_ZOOM = 15;

type MapSnapshotThumbnailProps = {
  lat: number;
  lng: number;
  zoom?: number;
  /** Mosaicos a cada lado del central: 1 basta para una miniatura, una imagen grande necesita 2 */
  radius?: number;
};

/**
 * Miniatura estática del mapa centrada en el despacho, con el mismo marcador que el mapa.
 * Usa los mosaicos públicos de OpenStreetMap (sin clave), así que se muestra la atribución exigida.
 */
export function MapSnapshotThumbnail({ lat, lng, zoom = DEFAULT_ZOOM, radius = 1 }: MapSnapshotThumbnailProps) {
  const gridSize = TILE_SIZE * (radius * 2 + 1);
  const { tileX, tileY, offsetX, offsetY } = latLngToTile(lat, lng, zoom);

  // El mosaico central es el que contiene el punto, los demás lo rodean
  const tiles = [];
  for (let row = -radius; row <= radius; row += 1) {
    for (let col = -radius; col <= radius; col += 1) {
      tiles.push({
        key: `${row}-${col}`,
        src: `https://tile.openstreetmap.org/${zoom}/${tileX + col}/${tileY + row}.png`,
        left: (col + radius) * TILE_SIZE,
        top: (row + radius) * TILE_SIZE,
      });
    }
  }

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-surface-container-low">
      {/* Se desplaza la cuadrícula para que el punto exacto quede en el centro de la miniatura */}
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: gridSize,
          height: gridSize,
          transform: `translate(${-(radius * TILE_SIZE + offsetX)}px, ${-(radius * TILE_SIZE + offsetY)}px)`,
        }}
      >
        {tiles.map((tile) => (
          <Image
            key={tile.key}
            src={tile.src}
            alt=""
            width={TILE_SIZE}
            height={TILE_SIZE}
            unoptimized
            className="absolute"
            style={{ left: tile.left, top: tile.top }}
          />
        ))}
      </div>

      {/* El punto dorado que marca el despacho en el mapa interactivo; más pequeño en la miniatura */}
      <span
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary shadow-md ${radius > 1 ? "size-5" : "size-3.5"}`}
      />

      <span className="absolute right-1 bottom-0.5 rounded bg-surface-container-lowest/80 px-1 text-[10px] leading-4 text-on-surface-variant">
        © OpenStreetMap
      </span>
    </div>
  );
}
