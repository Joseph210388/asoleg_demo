/** Para comparar lo que escribe una persona: sin tildes, mayúsculas ni espacios sobrantes. */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}
