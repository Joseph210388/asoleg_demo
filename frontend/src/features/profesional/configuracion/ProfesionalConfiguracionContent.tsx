"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FieldError } from "@/components/ui/FieldError";
import { SecuritySettings } from "@/features/account/SecuritySettings";
import { clearProfesionalSession, profesionalApiHeaders } from "@/features/auth/profesional/profesional-session";
import { profesionalPanelService, ProfesionalApiError } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

const inputClass =
  "min-h-11 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container";

/**
 * Configuración de la cuenta: seguridad (correo y contraseña) y borrado de la propia cuenta.
 * El abogado no puede borrar ni ver otras cuentas: eso es del panel de administración.
 */
export function ProfesionalConfiguracionContent() {
  const router = useRouter();
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const [password, setPassword] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const deleteAccount = async (event: FormEvent) => {
    event.preventDefault();
    setDeleting(true);
    setError(null);
    setPasswordError(null);
    try {
      await profesionalPanelService.deleteOwnAccount(password);
      clearProfesionalSession();
      router.replace("/");
    } catch (caught) {
      const httpStatus = caught instanceof ProfesionalApiError ? caught.status : 0;
      if (httpStatus === 401) setPasswordError(t.accountDeleteWrongPassword);
      else setError(t.genericError);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
    <SecuritySettings getHeaders={profesionalApiHeaders} />
    <section className="flex flex-col gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-5 sm:p-6" aria-labelledby="profesional-danger-title">
      <h2 id="profesional-danger-title" className="font-display-lg text-headline-sm text-error">
        {t.accountDangerTitle}
      </h2>
      <p className="text-body-md text-on-surface-variant">{t.accountDeleteBody}</p>

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="min-h-11 self-start rounded-lg border border-error/50 px-5 text-body-md font-semibold text-error hover:bg-error/5"
        >
          {t.accountDeleteCta}
        </button>
      ) : (
        <form onSubmit={deleteAccount} className="flex flex-col gap-4 sm:max-w-sm">
          <label className="flex flex-col gap-1.5 text-body-md font-semibold text-on-surface">
            {t.accountDeletePassword}
            <input
              type="password"
              autoComplete="current-password"
              className={inputClass}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <FieldError error={passwordError} />
          </label>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                setPassword("");
                setError(null);
                setPasswordError(null);
              }}
              className="min-h-11 rounded-lg border border-outline-variant px-5 text-body-md font-semibold text-on-surface"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={deleting || password.length === 0}
              className="min-h-11 rounded-lg bg-error px-5 text-body-md font-semibold text-on-error disabled:opacity-60"
            >
              {t.accountDeleteConfirm}
            </button>
          </div>
        </form>
      )}
      {error ? <p role="alert" className="text-body-md text-error">{error}</p> : null}
    </section>
    </div>
  );
}
