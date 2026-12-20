/** Formas de atender que se pueden marcar. En la base de datos, tener las dos se guarda como «ambas». */
export type ModalityOption = "presencial" | "online";

const BOTH = "ambas";

export function toModalityOptions(value: string): ModalityOption[] {
  if (value === BOTH) return ["presencial", "online"];
  return value === "presencial" || value === "online" ? [value] : [];
}

/** Valor a guardar tras marcar o desmarcar una opción; null si se quedaría sin ninguna. */
export function toggleModality(value: string, option: ModalityOption): string | null {
  const current = toModalityOptions(value);
  const next = current.includes(option) ? current.filter((item) => item !== option) : [...current, option];
  if (next.length === 0) return null;
  return next.length === 2 ? BOTH : next[0];
}
