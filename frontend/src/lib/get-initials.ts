/** Iniciales de la primera y la última palabra del nombre ("Abogado de Prueba" → "AP"). */
export function getInitials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "…";
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return `${words[0][0]}${last}`.toUpperCase();
}
