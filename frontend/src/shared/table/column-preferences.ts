/** Lo que cada persona ha ajustado en una tabla. Todo son ids de columnas de datos, salvo `widths`. */
export type ColumnPreferences = {
  order: string[];
  hidden: string[];
  widths: Record<string, number>;
};

export const EMPTY_PREFERENCES: ColumnPreferences = { order: [], hidden: [], widths: {} };

export const MIN_COLUMN_WIDTH = 80;
export const MAX_COLUMN_WIDTH = 800;

/** Acota un ancho. `titleWidth` es lo que ocupa el título en una línea y manda incluso sobre el máximo. */
export const clampColumnWidth = (width: number, titleWidth = 0) => {
  const min = Math.max(MIN_COLUMN_WIDTH, titleWidth);
  return Math.round(Math.min(Math.max(MAX_COLUMN_WIDTH, min), Math.max(min, width)));
};

const stringList = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === "string"))] : [];

// Los anchos no se acotan al mínimo aquí: foto y acciones se miden tal cual y pueden ser más estrechas
function widthMap(value: unknown): Record<string, number> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, number] => typeof entry[1] === "number" && entry[1] > 0 && entry[1] < Infinity,
    ),
  );
}

/** Lo guardado puede estar roto o ser de otra versión: se rescata campo a campo. */
export function parsePreferences(raw: string | null): ColumnPreferences {
  if (!raw) return EMPTY_PREFERENCES;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return EMPTY_PREFERENCES;
    const { order, hidden, widths } = value as Record<string, unknown>;
    return { order: stringList(order), hidden: stringList(hidden), widths: widthMap(widths) };
  } catch {
    return EMPTY_PREFERENCES;
  }
}

/**
 * Orden efectivo: el guardado sin las columnas que ya no existen, y cada columna nueva
 * detrás de la que la precede en el código, para que no aparezca perdida al final.
 */
export function resolveOrder(ids: readonly string[], saved: readonly string[]): string[] {
  const order = saved.filter((id) => ids.includes(id));
  ids.forEach((id, index) => {
    if (order.includes(id)) return;
    order.splice(index === 0 ? 0 : order.indexOf(ids[index - 1]!) + 1, 0, id);
  });
  return order;
}

/** Anchos de las columnas indicadas; descarta los demás, también los que guardara una versión anterior. */
export function pickWidths(widths: Record<string, number>, ids: readonly string[]): Record<string, number> {
  return Object.fromEntries(Object.entries(widths).filter(([id]) => ids.includes(id)));
}

/** Ocultas efectivas, sin contar las bloqueadas. Si no quedara ninguna a la vista (p. ej. se eliminó la única visible), se muestran todas. */
export function resolveHidden(ids: readonly string[], saved: readonly string[], locked: readonly string[] = []): string[] {
  const hidden = ids.filter((id) => saved.includes(id) && !locked.includes(id));
  return hidden.length === ids.length ? [] : hidden;
}

/** Muestra u oculta una columna, negándose a ocultar la última visible o una bloqueada. */
export function toggleHidden(ids: readonly string[], hidden: readonly string[], id: string, locked: readonly string[] = []): string[] {
  if (locked.includes(id)) return [...hidden];
  if (hidden.includes(id)) return hidden.filter((item) => item !== id);
  const next = [...hidden, id];
  return ids.every((item) => next.includes(item)) ? [...hidden] : next;
}

/** Lleva `id` a la posición que ocupa `targetId`. */
export function moveColumn(order: readonly string[], id: string, targetId: string): string[] {
  const from = order.indexOf(id);
  const to = order.indexOf(targetId);
  if (from < 0 || to < 0 || from === to) return [...order];
  const next = [...order];
  next.splice(from, 1);
  next.splice(to, 0, id);
  return next;
}
