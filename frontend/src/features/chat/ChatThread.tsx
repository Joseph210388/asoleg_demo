"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { ChatAvatar, formatChatDay, formatChatTime, type ChatAvatarData } from "@/features/chat/ChatLayout";
import { PrivacyNote, type PrivacyAudience } from "@/features/chat/PrivacyNote";
import { MESSAGE_MAX, type ChatMessage } from "@/features/chat/chat.service";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

/** Solo el abogado puede mandar enlaces; los suyos se pueden pulsar. */
function withLinks(text: string): ReactNode[] {
  // Con el grupo de captura, los trozos impares del resultado son las direcciones
  return text.split(/((?:https?:\/\/|www\.)[^\s]+[^\s.,;:!?)])/i).map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      <a key={index} href={part.startsWith("www.") ? `https://${part}` : part} target="_blank" rel="noopener noreferrer" className="underline">
        {part}
      </a>
    ),
  );
}

/** Un check si el mensaje está enviado; dos, en azul claro, si la otra persona ya lo leyó. */
function MessageTicks({ read }: { read: boolean }) {
  const { dictionary } = useI18n();
  const label = read ? dictionary.chat.statusRead : dictionary.chat.statusSent;
  return (
    <span title={label} className={`flex items-center ${read ? "text-sky-300" : ""}`}>
      <MaterialIcon name={read ? "done_all" : "done"} className="text-base" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

type ChatThreadProps = {
  /** Cabecera de la conversación: con quién es y sus acciones */
  header: ReactNode;
  messages: ChatMessage[];
  /** Hasta cuándo ha leído la otra persona */
  readAt: string | null;
  /** Quién está mirando, para poner sus mensajes a la derecha */
  side: "client" | "lawyer";
  /** A quién va dirigido el aviso de privacidad; por defecto, a quien mira */
  privacy?: PrivacyAudience;
  /** Con qué foto o logo sale cada lado junto a sus mensajes; sin entrada, sin imagen */
  avatars?: Partial<Record<"client" | "lawyer", ChatAvatarData>>;
  /** Hace pulsables los enlaces de los dos lados, no solo los del abogado */
  linkAll?: boolean;
  /** Sin él no se puede escribir y se enseña `notice` */
  onSend?: (text: string) => Promise<void>;
  notice?: ReactNode;
};

export function ChatThread({ header, messages, readAt, side, privacy = side, avatars, linkAll = false, onSend, notice }: ChatThreadProps) {
  const { locale, dictionary } = useI18n();
  const t = dictionary.chat;
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const lastId = messages.at(-1)?.id;

  // Solo baja cuando llega algo nuevo: si no, el refresco interrumpiría al que está releyendo
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [lastId]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !onSend) return;
    setSending(true);
    try {
      await onSend(text);
      setDraft("");
    } catch (error) {
      toastService.error(error instanceof Error ? error.message : t.error);
    } finally {
      setSending(false);
    }
  };

  // Enter envía y Mayús+Enter salta de línea; mientras se compone un acento no se envía nada
  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (!sending) event.currentTarget.form?.requestSubmit();
  };

  return (
    <>
      <div className="border-b border-outline-variant/60 px-4 py-3">{header}</div>
      <ol ref={list} className="min-h-32 flex-1 overflow-y-auto bg-surface px-4 py-4">
        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const day = formatChatDay(message.createdAt, locale);
          const newDay = !previous || formatChatDay(previous.createdAt, locale) !== day;
          // Los mensajes seguidos de la misma persona van pegados: se leen como un solo turno
          const sameTurn = !newDay && previous.sender === message.sender;
          const own = message.sender === side;
          const avatar = message.sender === "system" ? undefined : avatars?.[message.sender];
          return (
            <li key={message.id} className={`mx-auto flex w-full max-w-3xl flex-col ${sameTurn ? "mt-1" : index > 0 ? "mt-4" : ""}`}>
              {newDay ? (
                <div className="mb-4 flex items-center gap-3 text-xs font-medium text-on-surface-variant">
                  <span aria-hidden="true" className="h-px flex-1 bg-outline-variant/60" />
                  <span>{day}</span>
                  <span aria-hidden="true" className="h-px flex-1 bg-outline-variant/60" />
                </div>
              ) : null}
              {message.sender === "system" ? (
                <p className="self-center text-center text-sm text-on-surface-variant">{t.transferred.replace("{name}", message.body)}</p>
              ) : (
                <div className={`flex max-w-[92%] items-start gap-2 sm:max-w-[80%] ${own ? "flex-row-reverse self-end" : "self-start"}`}>
                {/* Solo en el primero del turno; en el resto queda el hueco para que los globos sigan alineados */}
                {avatar ? sameTurn ? <span aria-hidden="true" className="w-8 shrink-0" /> : <ChatAvatar size="sm" {...avatar} /> : null}
                <div className={`min-w-0 rounded-2xl px-3.5 py-2 ${own ? "bg-primary-container text-on-primary" : "border border-outline-variant/60 bg-surface-container-lowest text-on-surface"}`}>
                  <p className="break-words whitespace-pre-line text-body-md">{linkAll || message.sender === "lawyer" ? withLinks(message.body) : message.body}</p>
                  <p className={`mt-1 flex items-center justify-end gap-1 text-xs tabular-nums ${own ? "text-on-primary/75" : "text-on-surface-variant"}`}>
                    <time dateTime={message.createdAt}>{formatChatTime(message.createdAt, locale)}</time>
                    {own ? <MessageTicks read={message.readable !== false && readAt !== null && new Date(message.createdAt) <= new Date(readAt)} /> : null}
                  </p>
                </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {onSend ? (
        <form onSubmit={submit} className="border-t border-outline-variant/60 p-3">
          <div className="mx-auto flex w-full max-w-3xl items-end gap-2 rounded-2xl border border-outline bg-surface p-1.5 transition-colors focus-within:border-primary-container focus-within:ring-1 focus-within:ring-primary-container">
            <label className="min-w-0 flex-1">
              <span className="sr-only">{t.write}</span>
              <textarea
                rows={1}
                value={draft}
                maxLength={MESSAGE_MAX}
                placeholder={t.write}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={sendOnEnter}
                className="block max-h-40 min-h-11 w-full resize-none bg-transparent px-2.5 py-2.5 text-base text-on-surface outline-none [field-sizing:content] supports-[not(field-sizing:content)]:min-h-24 md:text-body-md"
              />
            </label>
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              aria-label={t.send}
              title={t.send}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary outline-none transition-[opacity,transform] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100 motion-reduce:transform-none"
            >
              <MaterialIcon name="send" />
            </button>
          </div>
          <PrivacyNote side={privacy} className="mt-2" />
        </form>
      ) : notice ? (
        <div className="flex flex-col gap-2 border-t border-outline-variant/60 p-4 text-center">
          <p className="text-body-sm text-on-surface-variant">{notice}</p>
          <PrivacyNote side={privacy} />
        </div>
      ) : null}
    </>
  );
}
