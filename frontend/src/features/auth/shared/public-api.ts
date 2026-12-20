/**
 * URL base del API. En la versión demo no hay backend: el API simulado vive en este mismo
 * Next (src/app/api/[...path]), así que siempre se usa el propio origen.
 */
export function getPublicApiBase(): string {
  // En el navegador basta la ruta relativa
  if (typeof window !== "undefined") return "/api";

  // En el servidor (SSR) fetch necesita una URL absoluta: se apunta al propio servidor
  return `http://localhost:${process.env.PORT ?? 3000}/api`;
}
