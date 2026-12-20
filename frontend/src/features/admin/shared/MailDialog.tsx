"use client";

import { useEffect, useState } from "react";
import { MAIL_TEMPLATES_PATH, type MailTemplate } from "@/features/admin/configuracion/mail-template";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { FichaDialog, fichaButtonClass } from "@/features/admin/shared/FichaDialog";
import { MailPreview } from "@/features/admin/shared/MailPreview";
import { TemplateList } from "@/features/admin/shared/TemplateList";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

export type MailRecipient = { id: number; name: string };

type MailResult = { configured: boolean; sent: number; failed: string[] };

type MailDialogProps = {
  recipients: MailRecipient[];
  onClose: () => void;
  onSent: () => void;
};

/** Envía una plantilla a uno o varios abogados; cada uno recibe la suya, sin ver a los demás. */
export function MailDialog({ recipients, onClose, onSent }: MailDialogProps) {
  const { mail: t } = useI18n().dictionary.admin;
  const [templates, setTemplates] = useState<MailTemplate[]>([]);
  // Ninguna marcada al abrir, para no enviar por descuido la primera
  const [templateId, setTemplateId] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const selected = templates.find((item) => item.id === templateId);

  useEffect(() => {
    adminRequest<MailTemplate[]>(MAIL_TEMPLATES_PATH)
      .then(setTemplates)
      .catch((caught: Error) => toastService.error(caught.message || t.error));
  }, [t.error]);

  const send = async () => {
    if (!selected) return;
    setSending(true);
    try {
      const result = await adminRequest<MailResult>("/abogados/correo", "POST", { lawyerIds: recipients.map((item) => item.id), templateId: selected.id });
      if (!result.configured) {
        toastService.error(t.notConfigured);
        return;
      }
      if (result.failed.length > 0) toastService.error(t.failed.replace("{names}", result.failed.join(", ")));
      if (result.sent > 0) toastService.success(t.sent.replace("{count}", String(result.sent)));
      onSent();
      onClose();
    } catch (caught) {
      toastService.error((caught as Error).message || t.error);
    } finally {
      setSending(false);
    }
  };

  return (
    <FichaDialog
      large
      title={t.title}
      icon="mail"
      subtitle={recipients.length === 1 ? recipients[0].name : t.recipients.replace("{count}", String(recipients.length))}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={`${fichaButtonClass} border border-outline-variant text-on-surface`}>
            {t.cancel}
          </button>
          <button type="button" onClick={() => void send()} disabled={sending || !selected} className={`${fichaButtonClass} bg-primary-container text-on-primary`}>
            {sending ? t.sending : t.send}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:col-span-2 md:grid-cols-[15rem_minmax(0,1fr)]">
        <TemplateList templates={templates} selectedId={templateId} onSelect={setTemplateId} />
        {selected ? (
          <div className="flex min-w-0 flex-col gap-2">
            <MailPreview subject={selected.subject} html={selected.html} title={t.preview} />
            <p className="text-body-sm text-on-surface-variant">{t.sampleNote}</p>
          </div>
        ) : (
          <p className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-outline-variant p-4 text-center text-body-md text-on-surface-variant">
            {t.chooseTemplate}
          </p>
        )}
      </div>
    </FichaDialog>
  );
}
