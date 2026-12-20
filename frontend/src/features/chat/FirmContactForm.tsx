"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PrivacyNote } from "@/features/chat/PrivacyNote";
import { MESSAGE_MAX, chatService, type ChatArea } from "@/features/chat/chat.service";
import { FieldError } from "@/components/ui/FieldError";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

type FirmContactFormProps = {
  firmRef: string;
  areas: ChatArea[];
  loggedIn: boolean;
};

const fieldClass = "w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-body-md text-on-surface outline-none focus:border-primary-container";

/** Cuadro «Pregunta al despacho» de la ficha pública. Solo envía un cliente con sesión. */
export function FirmContactForm({ firmRef, areas, loggedIn }: FirmContactFormProps) {
  const router = useRouter();
  const { dictionary } = useI18n();
  const t = dictionary.chat;
  const [areaId, setAreaId] = useState(areas.length === 1 ? String(areas[0].id) : "");
  // null = el cliente no ha tocado el texto sugerido, que así cambia con el idioma
  const [text, setText] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const message = text ?? dictionary.bufeteDetail.defaultMessage;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!loggedIn) {
      router.push("/cliente");
      return;
    }
    setSending(true);
    try {
      await chatService.start(firmRef, Number(areaId), message.trim());
      setSent(true);
      setText(null);
    } catch (error) {
      toastService.error(error instanceof Error ? error.message : t.error);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <p role="status" className="mt-4 text-body-md text-on-surface">
        {t.sent}{" "}
        <Link href="/cliente/mensajes" className="font-semibold text-primary underline">
          {t.clientTitle}
        </Link>
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
      <label>
        <span className="sr-only">{t.area}</span>
        <select value={areaId} required onChange={(event) => setAreaId(event.target.value)} className={fieldClass}>
          <option value="" disabled>{t.chooseArea}</option>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>{area.name}</option>
          ))}
        </select>
        <FieldError />
      </label>
      <label>
        <span className="sr-only">{dictionary.bufeteDetail.messageLabel}</span>
        <textarea rows={5} value={message} required maxLength={MESSAGE_MAX} onChange={(event) => setText(event.target.value)} className={`${fieldClass} resize-y`} />
        <FieldError />
      </label>
      <button type="submit" disabled={sending} className="asoleg-icon-row flex min-h-12 w-full justify-center rounded-lg bg-primary-container px-4 py-3 text-body-sm font-semibold text-on-primary hover:opacity-90 disabled:opacity-50">
        <MaterialIcon name="send" />
        <span>{loggedIn ? t.send : t.loginToSend}</span>
      </button>
      <PrivacyNote />
    </form>
  );
}
