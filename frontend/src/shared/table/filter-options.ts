import { normalizeText } from "@/lib/normalize-text";
import type { DataTableFilterOption, DataTableOptionsPage, DataTableOptionsQuery } from "./types";

/**
 * Opciones que se añaden a la lista cada vez que se llega al final.
 * En móvil o en una pantalla baja caben menos filas, así que la tanda es menor.
 */
export function getOptionsBatch() {
  return window.matchMedia("(min-width: 769px) and (min-height: 700px)").matches ? 15 : 10;
}

/** Si la opción sigue valiendo con lo marcado en el filtro padre; sin nada marcado valen todas. */
export function belongsTo(option: DataTableFilterOption, parents: readonly string[]) {
  return parents.length === 0 || (option.groups ?? []).some((group) => parents.includes(group));
}

/** Página de una lista que ya está entera en memoria, con la misma forma que las del servidor. */
export function pageOptions(
  options: readonly DataTableFilterOption[],
  { query, offset, limit }: Pick<DataTableOptionsQuery, "query" | "offset" | "limit">,
): DataTableOptionsPage {
  const matching = matchOptions(options, query);
  return { options: matching.slice(offset, offset + limit), hasMore: offset + limit < matching.length };
}

/** Opciones cuyo nombre contiene lo buscado, sin distinguir mayúsculas ni acentos. */
export function matchOptions(options: readonly DataTableFilterOption[], query: string) {
  const needle = normalizeText(query);
  if (!needle) return options;
  return options.filter((option) => normalizeText(option.label).includes(needle));
}

/**
 * Opciones a pintar: las primeras `limit` y, delante, las marcadas que quedarían fuera,
 * para poder desmarcarlas sin tener que bajar hasta ellas.
 */
export function renderableOptions(
  options: readonly DataTableFilterOption[],
  selected: readonly string[],
  limit: number,
) {
  const marked = new Set(selected);
  const pinned = options.slice(limit).filter((option) => marked.has(option.value));
  return [...pinned, ...options.slice(0, limit)];
}
