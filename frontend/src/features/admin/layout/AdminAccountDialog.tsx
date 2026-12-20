"use client";

import { useCallback, useEffect, useState } from "react";
import { PopupHeader } from "@/components/ui/PopupHeader";
import { AvatarPicker } from "@/features/account/AvatarPicker";
import { popupFieldClass, popupLabelClass } from "@/features/account/popup-styles";
import { ReadOnlyField } from "@/features/account/ReadOnlyField";
import { parseApiMessage } from "@/features/admin/shared/parse-api-message";
import {
  adminApiHeaders,
  getAdminToken,
  getPublicApiBase,
} from "@/features/auth/admin/admin-session";
import { useI18n } from "@/i18n/I18nProvider";
import { getInitials } from "@/lib/get-initials";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";
import { toastService } from "@/lib/toast.service";
import { FieldError } from "@/components/ui/FieldError";
import { useFormComplete } from "@/lib/use-form-complete";

export const ADMIN_PROFILE_UPDATED_EVENT = "asoleg-admin-profile-updated";

type AccountProfile = {
  id: number;
  email: string;
  nombre: string;
  apellidos: string;
  telefono: string | null;
  languageId: number | null;
  primerLogin: boolean;
  createdAt: string;
  roles: string[];
  fotoUrl: string | null;
};

type AdminAccountDialogProps = {
  open: boolean;
  onClose: () => void;
};

function formatDate(iso: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/** Perfil del admin: mismo popup que el de clientes y abogados, con sus propios datos. */
export function AdminAccountDialog({ open, onClose }: AdminAccountDialogProps) {
  useLockBodyScroll(open);
  const { locale, dictionary } = useI18n();
  const { account } = dictionary.admin;
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [form, setForm] = useState({ nombre: "", apellidos: "", telefono: "" });
  const [failed, setFailed] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { formRef, complete } = useFormComplete();

  const isDirty =
    profile !== null &&
    (form.nombre.trim() !== profile.nombre ||
      form.apellidos.trim() !== profile.apellidos ||
      form.telefono.trim() !== (profile.telefono ?? ""));

  const resetForm = useCallback((data: AccountProfile) => {
    setProfile(data);
    setForm({ nombre: data.nombre, apellidos: data.apellidos, telefono: data.telefono ?? "" });
  }, []);

  const load = useCallback(async () => {
    const base = getPublicApiBase();
    if (!base) {
      setFailed(account.missingApi);
      return;
    }
    try {
      const res = await fetch(`${base}/auth/me`, { headers: adminApiHeaders() });
      const data = await res.json().catch(() => null);
      if (!res.ok) setFailed(parseApiMessage(data) || account.loadError);
      else if (data && typeof data === "object" && "email" in data) resetForm(data as AccountProfile);
      else setFailed(account.unexpectedResponse);
    } catch {
      setFailed(account.connectionError);
    }
  }, [account, resetForm]);

  useEffect(() => {
    if (open) {
      void load();
    } else {
      setProfile(null);
      setFailed(null);
    }
  }, [open, load]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const base = getPublicApiBase();
    if (!base || !isDirty) return;
    setSaving(true);
    try {
      const res = await fetch(`${base}/auth/me`, {
        method: "PATCH",
        headers: adminApiHeaders(),
        body: JSON.stringify({
          nombre: form.nombre.trim(),
          apellidos: form.apellidos.trim(),
          telefono: form.telefono.trim() || null,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && typeof data === "object" && "email" in data) {
        resetForm(data as AccountProfile);
        toastService.success(account.saveSuccess);
        window.dispatchEvent(new CustomEvent(ADMIN_PROFILE_UPDATED_EVENT));
      } else {
        toastService.error(parseApiMessage(data) || account.saveError);
      }
    } catch {
      toastService.error(account.connectionError);
    } finally {
      setSaving(false);
    }
  };

  const field = (label: string, key: keyof typeof form, autoComplete: string, required = true, type = "text") => (
    <label className={popupLabelClass}>
      {label}
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        required={required}
        autoComplete={autoComplete}
        className={popupFieldClass}
      />
      <FieldError />
    </label>
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6" role="presentation">
      <div className="absolute inset-0 bg-on-surface/40" aria-hidden />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
        className="relative z-10 flex h-[min(92vh,38rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-outline-variant/80 bg-surface-container-lowest shadow-[0_20px_56px_rgba(13,28,50,0.16)]"
      >
        <PopupHeader title={account.title} titleId="account-dialog-title" onClose={onClose} closeLabel={account.close} />

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-3 sm:px-5 sm:py-4">
          {!profile ? (
            <p className={`text-body-md ${failed ? "text-error" : "text-on-surface-variant"}`}>{failed ?? account.loading}</p>
          ) : (
            <form ref={formRef} onSubmit={save} className="flex flex-1 flex-col gap-3">
              <AvatarPicker
                mediaUrl={profile.fotoUrl}
                getToken={getAdminToken}
                initials={getInitials(`${profile.nombre} ${profile.apellidos}`.trim() || profile.email)}
                onUploaded={(fotoUrl) => {
                  setProfile({ ...profile, fotoUrl });
                  // Avisa a la cabecera para que refresque la foto
                  window.dispatchEvent(new CustomEvent(ADMIN_PROFILE_UPDATED_EVENT));
                }}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {field(account.nombre, "nombre", "given-name")}
                {field(account.apellidos, "apellidos", "family-name")}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {field(account.telefono, "telefono", "tel", false, "tel")}
                <ReadOnlyField label={account.email} value={profile.email} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ReadOnlyField label={account.roles} value={profile.roles.join(", ") || "—"} />
                <ReadOnlyField label={account.registeredAt} value={formatDate(profile.createdAt, locale)} />
              </div>
              <div className="mt-auto flex justify-end pt-2">
                <button type="submit" disabled={saving || !isDirty || !complete} className="min-h-11 rounded-lg bg-primary-container px-5 py-2.5 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50 max-sm:w-full">
                  {saving ? account.saving : account.saveChanges}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
