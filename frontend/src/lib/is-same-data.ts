/** El orden de una lista de ids no cuenta: desmarcar y volver a marcar no es un cambio. */
const sortLists = (_key: string, value: unknown) => (Array.isArray(value) ? [...value].sort() : value);

/** Dice si dos datos de formulario son iguales, para no dejar guardar cuando no se ha tocado nada. */
export function isSameData(current: unknown, saved: unknown) {
  return JSON.stringify(current, sortLists) === JSON.stringify(saved, sortLists);
}
