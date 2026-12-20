"use client";

import { FieldError } from "@/components/ui/FieldError";
import { PopupHeader } from "@/components/ui/PopupHeader";
import { useEffect, useState } from "react";
import {
  clearClienteSession,
  clienteApiHeaders,
} from "@/features/auth/cliente/cliente-session";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";
import { toastService } from "@/lib/toast.service";

type DeleteAccountDialogProps = {
  onCancel: () => void;
  onDeleted: () => void;
};

/**
 * Confirmación para eliminar la cuenta: pide la contraseña para evitar un borrado por error.
 * Se monta solo mientras está abierta, así la contraseña escrita no queda guardada al cerrar.
 */
export function DeleteAccountDialog({ onCancel, onDeleted }: DeleteAccountDialogProps) {
  const { dictionary } = useI18n();
  const { profile: t } = dictionary;
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useLockBodyScroll(true);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Se captura antes que el popup de perfil para que Escape cierre solo esta ventana
      event.stopPropagation();
      onCancel();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onCancel]);

  // Borra la cuenta en el servidor y cierra la sesión local
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const base = getPublicApiBase();
    if (!base) {
      toastService.error(t.missingApi);
      return;
    }
    setDeleting(true);
    setPasswordError(null);
    try {
      const res = await fetch(`${base}/auth/me`, {
        method: "DELETE",
        headers: clienteApiHeaders(),
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        if (res.status === 401) setPasswordError(t.deleteAccountWrongPassword);
        else toastService.error(t.deleteAccountError);
        return;
      }
      clearClienteSession();
      toastService.success(t.deleteAccountSuccess);
      onDeleted();
    } catch {
      toastService.error(t.connectionError);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-700 flex items-end justify-center p-4 sm:items-center sm:p-6"
      role="presentation"
      onClick={onCancel}
    >
      <div className="absolute inset-0 bg-on-surface/40" aria-hidden />
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        aria-describedby="delete-account-warning"
        className="relative z-10 flex max-h-full w-full max-w-md flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <PopupHeader
          title={t.deleteAccountTitle}
          titleId="delete-account-title"
          icon="warning"
          onClose={onCancel}
          closeLabel={dictionary.common.close}
        />
        <div className="overflow-y-auto p-5 sm:p-6">
          <p id="delete-account-warning" className="text-body-md text-on-surface-variant">
            {t.deleteAccountWarning}
          </p>
          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            <label className="flex flex-col gap-2">
              <span className="text-body-md font-medium text-on-surface-variant">
                {t.deleteAccountPassword}
              </span>
              <input
                type="password"
                autoComplete="current-password"
                autoFocus
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-h-11 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 text-body-md text-on-surface outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/15"
              />
              <FieldError error={passwordError} />
            </label>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
              <button
                type="submit"
                disabled={!password || deleting}
                className="min-h-11 rounded-lg bg-error px-4 py-2 text-body-md font-semibold text-on-error transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? t.deletingAccount : t.deleteAccountConfirm}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
