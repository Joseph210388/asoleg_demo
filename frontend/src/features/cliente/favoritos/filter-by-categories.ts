import type { BufeteMapMarker } from "@/models/bufete.model";

const normalize = (value: string) => value.trim().toLowerCase();

/**
 * Deja los despachos que tengan alguna de las especialidades elegidas, no solo la principal.
 * La que coincide pasa a ser la mostrada, igual que en el buscador.
 */
export function filterByCategories(
  markers: BufeteMapMarker[],
  selected: string[],
): BufeteMapMarker[] {
  if (selected.length === 0) return markers;
  const wanted = new Set(selected.map(normalize));
  return markers.flatMap((marker) => {
    const match = marker.categorias?.find((name) => wanted.has(normalize(name)));
    return match ? [{ ...marker, categoriaNombre: match }] : [];
  });
}
