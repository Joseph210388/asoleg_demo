"use client";

import { useState, type FormEvent } from "react";
import { AccountField } from "@/features/account/AccountField";
import { patchAccount } from "@/features/account/account-request";
import { popupFieldClass, popupSubmitClass } from "@/features/account/popup-styles";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";
import { useFormComplete } from "@/lib/use-form-complete";

type ChangePasswordFormProps = {
  /** Cabeceras con el token del portal que lo usa */
  getHeaders: () => Record<string, string>;
  /** Aspecto de los campos, si la pantalla no es un popup */
  fieldClass?: string;
  /** Enfoca el primer campo al montarse, para cuando se abre en un diálogo */
  autoFocus?: boolean;
  onChanged?: () => void;
};

const empty = { current: "", next: "", confirm: "" };

type FieldErrors = Partial<Record<keyof typeof empty, string>>;

/** En qué campo se pinta cada error que puede responder el servidor. */
const serverFields = { currentPassword: "current", newPassword: "next" } as const;

/** Cambio de la contraseña de acceso. */
export function ChangePasswordForm({ getHeaders, onChanged, fieldClass = popupFieldClass, autoFocus = false }: ChangePasswordFormProps) {
  const t = useI18n().dictionary.profile;
  const [passwords, setPasswords] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const { formRef, complete } = useFormComplete();

  const field = (label: string, key: keyof typeof empty, autoComplete: string, minLength?: number) => (
    <AccountField label={label} value={passwords[key]} onChange={(value) => setPasswords({ ...passwords, [key]: value })} autoComplete={autoComplete} minLength={minLength} error={errors[key]} autoFocus={autoFocus && key === "current"} className={fieldClass} />
  );

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors({});
    if (passwords.next !== passwords.confirm) {
      setErrors({ confirm: t.passwordMismatch });
      return;
    }
    setBusy(true);
    const body = { currentPassword: passwords.current, newPassword: passwords.next };
    const saved = await patchAccount("/auth/me/password", getHeaders(), body, t, t.passwordChangeError, (apiField, message) => {
      if (apiField !== "currentPassword" && apiField !== "newPassword") return false;
      setErrors({ [serverFields[apiField]]: message });
      return true;
    });
    setBusy(false);
    if (!saved) return;
    setPasswords(empty);
    toastService.success(t.passwordChangeSuccess);
    onChanged?.();
  };

  return (
    <form ref={formRef} onSubmit={submit} className="flex flex-col gap-3">
      {field(t.currentPassword, "current", "current-password")}
      {field(t.newPassword, "next", "new-password", 6)}
      {field(t.confirmPassword, "confirm", "new-password", 6)}
      <button type="submit" disabled={busy || !complete} className={popupSubmitClass}>
        {busy ? t.savingPassword : t.updatePassword}
      </button>
    </form>
  );
}
