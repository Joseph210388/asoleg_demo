import { NextResponse } from "next/server";

/** Mismo formato de error que el API real (ApiErrorBody), para que la interfaz lo muestre como siempre. */
export function errorResponse(statusCode: number, message: string): NextResponse {
  return NextResponse.json({ message, statusCode }, { status: statusCode });
}

export const jsonResponse = <T>(body: T): NextResponse => NextResponse.json(body);

export const emptyResponse = (): NextResponse => new NextResponse(null, { status: 204 });

/** Mensaje bilingüe: el cliente no envía el idioma al hacer login, así que sirve para los dos. */
export const DEMO_AUTH_DISABLED_MESSAGE =
  "Versión demo: el acceso y el registro están desactivados. / Demo version: sign-in and registration are disabled.";

export function demoAuthDisabled(): NextResponse {
  return errorResponse(403, DEMO_AUTH_DISABLED_MESSAGE);
}

export type DemoRequest = {
  method: string;
  /** Ruta sin el prefijo /api, p. ej. "/bufetes/map" */
  path: string;
  /** Segmentos capturados por la ruta (":ref", etc.) */
  params: Record<string, string>;
  query: URLSearchParams;
};

export type DemoHandler = (request: DemoRequest) => NextResponse | Promise<NextResponse>;

/** Idioma pedido en ?lang=; cualquier otro valor cae en castellano como el API real. */
export function getLang(query: URLSearchParams): "es" | "en" {
  return query.get("lang") === "en" ? "en" : "es";
}

/** Entero opcional de la query; null si falta o no es un número válido. */
export function getNumber(query: URLSearchParams, key: string): number | null {
  const raw = query.get(key);
  if (raw === null || raw.trim() === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}
