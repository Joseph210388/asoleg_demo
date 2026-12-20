import { getPublicApiBase } from "@/features/auth/shared/public-api";

export type ApiErrorBody = {
  message?: string | string[];
  statusCode?: number;
};

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<{ data: T | null; ok: boolean; status: number }> {
  const base = getPublicApiBase();
  if (!base) {
    return { data: null, ok: false, status: 0 };
  }
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }
  const res = await fetch(`${base}${path}`, { ...options, headers });
  const data = (await res.json().catch(() => null)) as T | null;
  return { data, ok: res.ok, status: res.status };
}

export function getErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === "object" && "message" in data) {
    const msg = (data as ApiErrorBody).message;
    return Array.isArray(msg) ? msg.join(", ") : String(msg ?? fallback);
  }
  return fallback;
}
