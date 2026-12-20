import { normalizeText } from "@/lib/normalize-text";

type CheckedIdentity = {
  fullName: string | null;
  barNumber: string | null;
  barAssociation: string | null;
};

const normalize = (value: string | null) => normalizeText((value ?? "").replace(/\s+/g, " "));

/**
 * Misma regla que aplica el servidor al guardar (backend: shared/identity/identity-change.ts);
 * aquí solo sirve para avisar antes. Rellenar un dato que estaba vacío no cuenta.
 */
export function replacesCheckedIdentity(before: CheckedIdentity, after: CheckedIdentity) {
  return (["fullName", "barNumber", "barAssociation"] as const).some((key) => {
    const previous = normalize(before[key]);
    return previous !== "" && previous !== normalize(after[key]);
  });
}
