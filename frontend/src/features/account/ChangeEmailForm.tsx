"use client";

import { useState, type FormEvent } from "react";
import { AccountField } from "@/features/account/AccountField";
import { patchAccount } from "@/features/account/account-request";
import { popupFieldClass, popupSubmitClass } from "@/features/account/popup-styles";
import { useI18n } from "@/i18n/I18nProvider";
import { localizeApiError, type ApiErrorField } from "@/lib/field-errors";
import { toastService } from "@/lib/toast.service";
import { useFormComplete } from "@/lib/use-form-complete";

type ChangeEmailFormProps = {
  email: string;
  /** Cabeceras con el token del portal que lo usa */
  getHeaders: () => Record<string, string>;
  /** Aspecto de los campos, si la pantalla no es un popup */
  fieldClass?: string;
  /** Enfoca el primer campo al montarse, para cuando se abre en un diálogo */
  autoFocus?: boolean;
  onChanged: (email: string) => void;
};

/** Cambio del correo de acceso; se confirma con la contraseña actual. */
export function ChangeEmailForm({ email, getHeaders, onChanged, fieldClass = popupFieldClass, autoFocus = false }: ChangeEmailFormProps) {
  const { dictionary } = useI18n();
  const t = dictionary.profile;
  const [newEmail, setNewEmail] = useState(email);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<ApiErrorField, string>>>({});
  const { formRef, complete } = useFormComplete();
  const next = newEmail.trim().toLowerCase();
  const changed = next !== email;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    const saved = await patchAccount("/auth/me", getHeaders(), { email: next, currentPassword: password }, t, t.saveError, (field, message) => {
      if (field !== "email" && field !== "currentPassword") return false;
      setErrors({ [field]: localizeApiError(message, dictionary.fieldErrors) });
      return true;
    });
    setBusy(false);
    if (!saved) return;
    setPassword("");
    toastService.success(t.emailChanged);
    onChanged(next);
  };

  return (
    <form ref={formRef} onSubmit={submit} className="flex flex-col gap-3">
      <p className="text-body-md text-on-surface-variant">{t.emailHint}</p>
      <AccountField label={t.email} value={newEmail} onChange={setNewEmail} autoComplete="email" type="email" error={errors.email} autoFocus={autoFocus} className={fieldClass} />
      {changed ? <AccountField label={t.currentPassword} value={password} onChange={setPassword} autoComplete="current-password" error={errors.currentPassword} className={fieldClass} /> : null}
      <button type="submit" disabled={!changed || !password || busy || !complete} className={popupSubmitClass}>
        {t.changeEmail}
      </button>
    </form>
  );
}
