"use client";

import { useEffect, useRef, useState } from "react";
import { ChangeEmailForm } from "@/features/account/ChangeEmailForm";
import { ChangePasswordForm } from "@/features/account/ChangePasswordForm";
import { SettingsGroup } from "@/features/account/SettingsGroup";
import { FichaDialog } from "@/features/admin/shared/FichaDialog";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { useI18n } from "@/i18n/I18nProvider";

type SecurityAction = "email" | "password";

type SecuritySettingsProps = {
  /** Cabeceras con el token del portal que la usa */
  getHeaders: () => Record<string, string>;
  onEmailChanged?: () => void;
};

/** Correo actual de la sesión; se pide al abrir el diálogo para no enseñar uno ya cambiado. */
function useAccountEmail(getHeaders: () => Record<string, string>) {
  const [email, setEmail] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    fetch(`${getPublicApiBase()}/auth/me`, { headers: getHeaders() })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { email: string };
        if (active) setEmail(data.email);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [getHeaders]);
  return { email, failed };
}

function EmailDialogBody({ getHeaders, onChanged }: { getHeaders: () => Record<string, string>; onChanged: () => void }) {
  const t = useI18n().dictionary.profile;
  const { email, failed } = useAccountEmail(getHeaders);
  if (failed) return <p role="alert" className="text-body-md text-error">{t.connectionError}</p>;
  if (email === null) return <p role="status" className="text-body-md text-on-surface-variant">{t.loading}</p>;
  return <ChangeEmailForm email={email} getHeaders={getHeaders} onChanged={onChanged} autoFocus />;
}

/** Sección «Seguridad» de Configuración, igual para administradores y abogados. */
export function SecuritySettings({ getHeaders, onEmailChanged }: SecuritySettingsProps) {
  const t = useI18n().dictionary.profile;
  const [open, setOpen] = useState<SecurityAction | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const openDialog = (action: SecurityAction, row: HTMLButtonElement) => {
    trigger.current = row;
    setOpen(action);
  };
  const close = () => {
    setOpen(null);
    trigger.current?.focus();
  };

  const options = [
    { id: "email" as const, title: t.changeEmail, description: t.emailHint },
    { id: "password" as const, title: t.changePassword, description: t.securityHint },
  ];
  const emailChanged = () => {
    close();
    onEmailChanged?.();
  };

  return (
    <div className="contents">
      <SettingsGroup title={t.securityTitle} options={options} onSelect={openDialog} />
      {open ? (
        <FichaDialog title={open === "email" ? t.changeEmail : t.changePassword} icon={open === "email" ? "mail" : "lock"} onClose={close}>
          <div className="min-w-0 sm:col-span-2">
            {open === "email" ? <EmailDialogBody getHeaders={getHeaders} onChanged={emailChanged} /> : <ChangePasswordForm getHeaders={getHeaders} onChanged={close} autoFocus />}
          </div>
        </FichaDialog>
      ) : null}
    </div>
  );
}
