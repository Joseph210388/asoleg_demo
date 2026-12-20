import { parseApiMessage } from "@/features/admin/shared/parse-api-message";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { adoptRenewedToken } from "@/features/auth/shared/session-revocation";
import type { Dictionary } from "@/i18n/dictionaries";
import { findApiErrorField, type ApiErrorField } from "@/lib/field-errors";
import { toastService } from "@/lib/toast.service";

/**
 * PATCH a la cuenta propia con aviso del motivo si el servidor lo rechaza. Si `showFieldError`
 * reconoce el motivo como de uno de sus campos, lo pinta ahí y no sale el toast.
 */
export async function patchAccount(
  path: string,
  headers: Record<string, string>,
  body: unknown,
  t: Dictionary["profile"],
  fallback: string,
  showFieldError: (field: ApiErrorField, message: string) => boolean,
): Promise<boolean> {
  const base = getPublicApiBase();
  if (!base) {
    toastService.error(t.missingApi);
    return false;
  }
  try {
    const res = await fetch(`${base}${path}`, { method: "PATCH", headers, body: JSON.stringify(body) });
    if (!res.ok) {
      const message = parseApiMessage(await res.json().catch(() => null)) || fallback;
      const field = findApiErrorField(message);
      if (!field || !showFieldError(field, message)) toastService.error(message);
      return false;
    }
    adoptRenewedToken(headers, await res.json().catch(() => null));
    return true;
  } catch {
    toastService.error(t.connectionError);
    return false;
  }
}
