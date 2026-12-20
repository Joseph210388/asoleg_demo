"use client";

import { SectionTitle } from "@/components/ui/SectionTitle";
import { ChangeEmailForm } from "@/features/account/ChangeEmailForm";
import { ChangePasswordForm } from "@/features/account/ChangePasswordForm";
import { useI18n } from "@/i18n/I18nProvider";

type SecuritySectionProps = {
  email: string;
  /** Cabeceras con el token del portal que la usa */
  getHeaders: () => Record<string, string>;
  onEmailChanged: (email: string) => void;
  fieldClass: string;
};

/** Correo de acceso y contraseña, uno debajo del otro: la pestaña Seguridad del perfil del cliente. */
export function SecuritySection({ email, getHeaders, onEmailChanged, fieldClass }: SecuritySectionProps) {
  const t = useI18n().dictionary.profile;

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <SectionTitle>{t.emailSectionTitle}</SectionTitle>
        <ChangeEmailForm email={email} getHeaders={getHeaders} onChanged={onEmailChanged} fieldClass={fieldClass} />
      </section>
      <section className="flex flex-col gap-3 border-t border-outline-variant/60 pt-5">
        <SectionTitle>{t.changePassword}</SectionTitle>
        <ChangePasswordForm getHeaders={getHeaders} fieldClass={fieldClass} />
      </section>
    </div>
  );
}
