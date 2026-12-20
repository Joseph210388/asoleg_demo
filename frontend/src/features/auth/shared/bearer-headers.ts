/**
 * JSON + Authorization Bearer cuando hay token (compartido por portales).
 */
export function bearerJsonHeaders(getToken: () => string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

/** Solo Authorization (p. ej. multipart sin Content-Type manual). */
export function bearerAuthHeaders(getToken: () => string | null): Record<string, string> {
  const token = getToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}
