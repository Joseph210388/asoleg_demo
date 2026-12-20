import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { parseApiMessage } from "@/features/admin/shared/parse-api-message";

/**
 * Llamada autenticada al API desde el panel. Lanza un Error con el mensaje del servidor
 * (vacío si no lo hay) para que cada pantalla ponga su texto por defecto.
 */
export async function adminRequest<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${getPublicApiBase()}${path}`, {
    method,
    headers: { ...adminApiHeaders(), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  // Un borrado responde 204 sin cuerpo
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(parseApiMessage(data) ?? "");
  return data as T;
}
