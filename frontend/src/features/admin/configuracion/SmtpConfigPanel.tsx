"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { API_PATHS } from "@/lib/constants";
import { toastService } from "@/lib/toast.service";
import { useI18n } from "@/i18n/I18nProvider";
import { FieldError } from "@/components/ui/FieldError";
import { useFormComplete } from "@/lib/use-form-complete";

export type SmtpForm = {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  hasPassword: boolean;
  source: "database" | "env" | "none";
};

type SmtpSecurity = "STARTTLS" | "SSL_TLS" | "NONE";

type SmtpProvider = {
  id: string;
  name: string;
  host: string;
  /** Texto de puerto en la tabla (puede ser «465/587»). */
  portLabel: string;
  /** Texto de seguridad en la tabla. */
  securityLabel: "STARTTLS" | "SSL/TLS";
  /** Puerto que se aplica al formulario al hacer clic. */
  applyPort: number;
  applySecurity: SmtpSecurity;
};

const SMTP_PROVIDERS: SmtpProvider[] = [
  {
    id: "icloud",
    name: "iCloud (Apple)",
    host: "smtp.mail.me.com",
    portLabel: "587",
    securityLabel: "STARTTLS",
    applyPort: 587,
    applySecurity: "STARTTLS",
  },
  {
    id: "gmail",
    name: "Gmail (Google)",
    host: "smtp.gmail.com",
    portLabel: "465/587",
    securityLabel: "SSL/TLS",
    applyPort: 587,
    applySecurity: "STARTTLS",
  },
  {
    id: "outlook",
    name: "Outlook / Hotmail",
    host: "smtp.outlook.com",
    portLabel: "587",
    securityLabel: "STARTTLS",
    applyPort: 587,
    applySecurity: "STARTTLS",
  },
  {
    id: "yahoo",
    name: "Yahoo Mail",
    host: "smtp.mail.yahoo.com",
    portLabel: "465/587",
    securityLabel: "SSL/TLS",
    applyPort: 587,
    applySecurity: "STARTTLS",
  },
];

function securityFromPort(port: number): SmtpSecurity {
  if (port === 465) return "SSL_TLS";
  if (port === 587 || port === 2525) return "STARTTLS";
  return "NONE";
}

function portForSecurity(security: SmtpSecurity, currentPort: number): number {
  if (security === "SSL_TLS") return 465;
  if (security === "STARTTLS") {
    return currentPort === 465 ? 587 : currentPort || 587;
  }
  return currentPort === 465 || currentPort === 587 ? 25 : currentPort;
}

const fieldLabelClass =
  "block text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-on-surface-variant";
const fieldInputClass =
  "mt-1.5 min-h-11 w-full rounded-lg border border-outline/80 bg-surface-container-lowest px-3 text-body-md text-on-surface outline-none transition-[border-color,box-shadow] focus:border-primary-container focus:ring-2 focus:ring-primary-container/15";

type SmtpConfigPanelProps = {
  smtp: SmtpForm;
  setSmtp: React.Dispatch<React.SetStateAction<SmtpForm>>;
  loading: boolean;
  saving: boolean;
  error: string | null;
  onSave: (event: React.FormEvent) => void;
  /** Notifica al padre si el formulario SMTP tiene cambios sin guardar. */
  onDirtyChange?: (dirty: boolean) => void;
};

/**
 * Panel SMTP: formulario a la izquierda; prueba + proveedores a la derecha.
 * «Guardar» solo dentro del cuadro SMTP cuando hay cambios.
 */
export function SmtpConfigPanel({
  smtp,
  setSmtp,
  loading,
  saving,
  error,
  onSave,
  onDirtyChange,
}: SmtpConfigPanelProps) {
  const { dictionary } = useI18n();
  const { config, account, table, common } = dictionary.admin;
  const [security, setSecurity] = useState<SmtpSecurity>(() =>
    securityFromPort(smtp.port),
  );
  const [showPass, setShowPass] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [testSending, setTestSending] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const [activeProviderId, setActiveProviderId] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const { formRef, complete } = useFormComplete();
  const wasSavingRef = useRef(saving);
  const wasLoadingRef = useRef(loading);

  const markDirty = () => setIsDirty(true);

  // Al terminar la carga, el formulario queda limpio
  useEffect(() => {
    const finishedLoad = wasLoadingRef.current && !loading;
    wasLoadingRef.current = loading;
    if (finishedLoad) {
      setIsDirty(false);
      setSecurity(securityFromPort(smtp.port));
      setActiveProviderId(null);
    }
  }, [loading, smtp.port]);

  // Tras guardar con éxito, quitar dirty
  useEffect(() => {
    const finishedSave = wasSavingRef.current && !saving;
    wasSavingRef.current = saving;
    if (finishedSave && !error) {
      setIsDirty(false);
    }
  }, [saving, error]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    setSecurity(securityFromPort(smtp.port));
  }, [smtp.port]);

  const securityLabel = useMemo(() => {
    return {
      STARTTLS: config.smtpSecurityTls,
      SSL_TLS: config.smtpSecuritySsl,
      NONE: config.smtpSecurityNone,
    } as const;
  }, [config]);

  const applyProvider = (provider: SmtpProvider) => {
    setActiveProviderId(provider.id);
    setSecurity(provider.applySecurity);
    markDirty();
    setSmtp((prev) => ({
      ...prev,
      host: provider.host,
      port: provider.applyPort,
    }));
  };

  const handleSecurityChange = (next: SmtpSecurity) => {
    setSecurity(next);
    setActiveProviderId(null);
    markDirty();
    setSmtp((prev) => ({
      ...prev,
      port: portForSecurity(next, prev.port),
    }));
  };

  const handlePortChange = (port: number) => {
    setActiveProviderId(null);
    markDirty();
    setSmtp((prev) => ({ ...prev, port }));
    setSecurity(securityFromPort(port));
  };

  const sendTestEmail = async () => {
    const base = getPublicApiBase();
    if (!base) {
      setTestError(common.missingApi);
      return;
    }
    const to = testEmail.trim();
    if (!to) {
      setTestError(config.smtpTestError);
      toastService.error(config.smtpTestError);
      return;
    }
    setTestSending(true);
    setTestError(null);
    try {
      const res = await fetch(`${base}${API_PATHS.configuracionSmtpTest}`, {
        method: "POST",
        headers: { ...adminApiHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({
          to,
          host: smtp.host,
          port: Number(smtp.port) || 587,
          user: smtp.user,
          from: smtp.from,
          ...(smtp.pass.trim() ? { pass: smtp.pass } : {}),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        const msg = Array.isArray(data?.message)
          ? data.message.join(" ")
          : data?.message;
        const errorMsg = msg || config.smtpTestError;
        setTestError(errorMsg);
        toastService.error(errorMsg);
        return;
      }
      toastService.success(config.smtpTestOk);
    } catch {
      setTestError(common.connectionError);
      toastService.error(common.connectionError);
    } finally {
      setTestSending(false);
    }
  };

  return (
    <form ref={formRef} className="flex flex-col gap-5" onSubmit={onSave}>
      {loading ? (
        <p className="text-body-md text-on-surface-variant">{table.loading}</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)] lg:items-start">
          <section className="min-w-0 rounded-2xl border border-outline-variant/70 bg-surface-container-lowest p-4 shadow-[0_6px_20px_rgba(13,28,50,0.05)] sm:p-5">
            <h3 className="font-headline-sm text-[clamp(1.05rem,2vw,1.25rem)] text-primary-container">
              {config.smtpSectionTitle}
            </h3>

            <div className="mt-4 flex flex-col gap-4">
              <label className={fieldLabelClass}>
                {config.smtpHost}
                <span className="text-error" aria-hidden>
                  *
                </span>
                <input
                  required
                  value={smtp.host}
                  onChange={(e) => {
                    setActiveProviderId(null);
                    markDirty();
                    setSmtp((prev) => ({ ...prev, host: e.target.value }));
                  }}
                  className={fieldInputClass}
                  placeholder="smtp.gmail.com"
                  autoComplete="off"
                />
                <FieldError />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className={fieldLabelClass}>
                  {config.smtpPort}
                  <span className="text-error" aria-hidden>
                    *
                  </span>
                  <input
                    required
                    type="number"
                    min={1}
                    max={65535}
                    value={smtp.port}
                    onChange={(e) =>
                      handlePortChange(Number(e.target.value) || 587)
                    }
                    className={fieldInputClass}
                  />
                  <FieldError />
                </label>

                <label className={fieldLabelClass}>
                  {config.smtpSecurity}
                  <span className="text-error" aria-hidden>
                    *
                  </span>
                  <span className="relative mt-1.5 block">
                    <select
                      value={security}
                      onChange={(e) =>
                        handleSecurityChange(e.target.value as SmtpSecurity)
                      }
                      className={`${fieldInputClass} mt-0 appearance-none pr-10`}
                    >
                      <option value="STARTTLS">{securityLabel.STARTTLS}</option>
                      <option value="SSL_TLS">{securityLabel.SSL_TLS}</option>
                      <option value="NONE">{securityLabel.NONE}</option>
                    </select>
                    <MaterialIcon
                      name="expand_more"
                      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xl text-on-surface-variant"
                    />
                  </span>
                </label>
              </div>

              <label className={fieldLabelClass}>
                {config.smtpUser}
                <span className="text-error" aria-hidden>
                  *
                </span>
                <input
                  required
                  value={smtp.user}
                  onChange={(e) => {
                    markDirty();
                    setSmtp((prev) => ({ ...prev, user: e.target.value }));
                  }}
                  className={fieldInputClass}
                  placeholder="cuenta@dominio.com"
                  autoComplete="username"
                />
                <FieldError />
              </label>

              <label className={fieldLabelClass}>
                {config.smtpPass}
                <div className="relative mt-1.5">
                  <input
                    type={showPass ? "text" : "password"}
                    value={smtp.pass}
                    onChange={(e) => {
                      markDirty();
                      setSmtp((prev) => ({ ...prev, pass: e.target.value }));
                    }}
                    className={`${fieldInputClass} mt-0 pr-11`}
                    placeholder={
                      smtp.hasPassword
                        ? config.smtpPassKeep
                        : config.smtpPassPlaceholder
                    }
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((prev) => !prev)}
                    className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-on-surface-variant hover:bg-primary-container/8 hover:text-primary-container"
                    aria-label={
                      showPass ? config.smtpHidePass : config.smtpShowPass
                    }
                  >
                    <MaterialIcon
                      name={showPass ? "visibility_off" : "visibility"}
                      className="text-xl"
                    />
                  </button>
                </div>
              </label>

              <label className={fieldLabelClass}>
                {config.smtpFrom}
                <input
                  value={smtp.from}
                  onChange={(e) => {
                    markDirty();
                    setSmtp((prev) => ({ ...prev, from: e.target.value }));
                  }}
                  className={fieldInputClass}
                  placeholder="ASOLEG <noreply@example.com>"
                  autoComplete="off"
                />
              </label>

              {error ? (
                <p role="alert" className="text-body-sm text-error">
                  {error}
                </p>
              ) : null}

              {isDirty ? (
                <div className="flex justify-end border-t border-outline-variant/50 pt-4">
                  <button
                    type="submit"
                    disabled={loading || saving || !complete}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-container px-5 text-body-md font-medium text-on-primary disabled:opacity-50"
                  >
                    {saving ? account.saving : config.smtpSaveData}
                  </button>
                </div>
              ) : null}
            </div>
          </section>

          <div className="flex min-w-0 flex-col gap-5">
            <section className="rounded-2xl border border-outline-variant/70 bg-surface-container-lowest p-4 shadow-[0_6px_20px_rgba(13,28,50,0.05)] sm:p-5">
              <h3 className="font-headline-sm text-[clamp(1.05rem,2vw,1.25rem)] text-primary-container">
                {config.smtpTestTitle}
              </h3>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className={`${fieldLabelClass} min-w-0 flex-1`}>
                  {config.smtpTestEmail}
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    className={fieldInputClass}
                    placeholder={config.smtpTestPlaceholder}
                    autoComplete="email"
                  />
                  <FieldError />
                </label>
                <button
                  type="button"
                  onClick={() => void sendTestEmail()}
                  disabled={testSending || loading || !testEmail.trim()}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary-container px-4 text-body-md font-medium text-on-primary disabled:opacity-50 sm:min-w-30"
                >
                  <MaterialIcon name="send" className="text-lg" />
                  <span>
                    {testSending ? config.smtpTestSending : config.smtpTestSend}
                  </span>
                </button>
              </div>
              {testError ? (
                <p role="alert" className="mt-3 text-body-sm text-error">
                  {testError}
                </p>
              ) : null}
            </section>

            <aside className="min-w-0 overflow-hidden rounded-2xl border border-outline-variant/70 bg-on-surface text-on-primary shadow-[0_6px_20px_rgba(13,28,50,0.08)]">
              <div className="border-b border-white/10 px-4 py-3.5 sm:px-5">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-headline-sm text-[clamp(1rem,1.8vw,1.15rem)] text-white">
                      {config.smtpProvidersTitle}
                    </h3>
                    <p className="mt-1 text-body-sm text-white/70">
                      {config.smtpProvidersHint}
                    </p>
                  </div>
                  <span className="group relative shrink-0 pt-0.5">
                    <button
                      type="button"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white focus-visible:outline-none"
                      aria-label={config.smtpProvidersInfoAria}
                      aria-describedby="smtp-providers-info-tooltip"
                    >
                      <MaterialIcon name="info" className="text-xl" />
                    </button>
                    <span
                      id="smtp-providers-info-tooltip"
                      role="tooltip"
                      className="pointer-events-none absolute right-0 top-full z-30 mt-2 w-[min(18rem,calc(100vw-3rem))] rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2.5 text-left text-body-sm leading-snug text-on-surface opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 sm:w-72"
                    >
                      {config.smtpProvidersInfo}
                    </span>
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-md border-collapse text-left text-body-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-[0.65rem] uppercase tracking-[0.08em] text-white/55">
                      <th className="px-4 py-2.5 font-semibold sm:px-5">
                        {config.smtpProviderCol}
                      </th>
                      <th className="px-3 py-2.5 font-semibold">SMTP</th>
                      <th className="px-3 py-2.5 font-semibold">
                        {config.smtpPort}
                      </th>
                      <th className="px-4 py-2.5 font-semibold sm:px-5">
                        {config.smtpSecurity}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {SMTP_PROVIDERS.map((provider) => {
                      const selected = activeProviderId === provider.id;
                      return (
                        <tr key={provider.id}>
                          <td colSpan={4} className="p-0">
                            <button
                              type="button"
                              onClick={() => applyProvider(provider)}
                              className={`grid w-full grid-cols-[minmax(0,1.35fr)_minmax(0,1.25fr)_minmax(4.5rem,0.7fr)_minmax(5.5rem,0.75fr)] items-center gap-0 px-4 py-2.5 text-left transition-colors sm:px-5 ${
                                selected
                                  ? "bg-primary-container/40 text-white"
                                  : "text-white/90 hover:bg-white/8"
                              }`}
                            >
                              <span className="truncate font-medium">
                                {provider.name}
                              </span>
                              <span className="truncate font-mono text-[0.8rem] text-white/75">
                                {provider.host}
                              </span>
                              <span className="whitespace-nowrap font-mono text-[0.8rem] text-white/75">
                                {provider.portLabel}
                              </span>
                              <span className="whitespace-nowrap font-mono text-[0.8rem] text-white/75">
                                {provider.securityLabel}
                              </span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </aside>
          </div>
        </div>
      )}
    </form>
  );
}
