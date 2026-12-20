"use client";

import { useCallback, useState } from "react";
import { ChatLayout, ChatAvatar, formatChatDate } from "@/features/chat/ChatLayout";
import { ChatThread } from "@/features/chat/ChatThread";
import { teamChatService, teamContactKey, type TeamContact, type TeamThread } from "@/features/chat/chat.service";
import { CHAT_CHANGED_EVENT } from "@/features/chat/useChatNotifications";
import { usePolling } from "@/features/chat/usePolling";
import { usePrivateMediaSrc } from "@/features/media/PrivateMediaImage";
import { getProfesionalToken } from "@/features/auth/profesional/profesional-session";
import { useI18n } from "@/i18n/I18nProvider";

type TeamMessagesContentProps = {
  contacts: TeamContact[];
  /** Vuelve a pedir los contactos: cambian el último mensaje y los sin leer */
  onRefresh: () => Promise<void>;
  initialKey: string | null;
};

/** Pestaña «Equipo» de Mensajes: conversaciones uno a uno con los compañeros. */
export function TeamMessagesContent({ contacts, onRefresh, initialKey }: TeamMessagesContentProps) {
  const { locale, dictionary } = useI18n();
  const t = dictionary.chat;
  const [selectedKey, setSelectedKey] = useState<string | null>(initialKey);
  // Se guarda con su clave para no enseñar los mensajes de un compañero bajo el nombre de otro
  const [thread, setThread] = useState<(TeamThread & { key: string }) | null>(null);
  const [failed, setFailed] = useState(false);

  const selected = contacts.find((contact) => teamContactKey(contact) === selectedKey);
  const firmId = selected?.firmId;
  const lawyerId = selected?.lawyerId;
  // Se descarga una vez para toda la conversación: si no, cada turno de mensajes pediría la misma foto
  const photoSrc = usePrivateMediaSrc(selected?.fotoUrl, getProfesionalToken);

  const load = useCallback(async () => {
    if (firmId === undefined || lawyerId === undefined) return;
    try {
      const data = await teamChatService.get(firmId, lawyerId);
      setThread({ ...data, key: `${firmId}-${lawyerId}` });
      setFailed(false);
      await onRefresh();
      window.dispatchEvent(new Event(CHAT_CHANGED_EVENT));
    } catch {
      setFailed(true);
    }
  }, [firmId, lawyerId, onRefresh]);

  usePolling(load);

  const severalFirms = new Set(contacts.map((contact) => contact.firmId)).size > 1;
  const items = contacts.map((contact) => ({
    id: teamContactKey(contact),
    title: contact.name,
    name: contact.name,
    avatar: { imageUrl: contact.fotoUrl, getToken: getProfesionalToken },
    subtitle: severalFirms ? contact.firmName : "",
    preview: contact.lastMessage ?? t.teamNoMessages,
    date: contact.lastMessageAt ? formatChatDate(contact.lastMessageAt, locale) : "",
    unread: contact.unread,
  }));

  return (
    <ChatLayout className="flex-1" items={items} selectedId={selected ? selectedKey : null} onSelect={setSelectedKey}>
      {selected && thread?.key === selectedKey ? (
        <ChatThread
          key={thread.key}
          side="lawyer"
          privacy="team"
          linkAll
          avatars={{ client: { name: selected.name, imageUrl: photoSrc } }}
          // ChatThread coloca a la derecha lo del lado que mira: lo del compañero entra por el otro
          messages={thread.messages.map((message) => ({ ...message, sender: message.own ? "lawyer" : "client" }))}
          readAt={thread.readAt}
          header={
            <div className="flex items-center gap-3">
              <ChatAvatar name={selected.name} imageUrl={photoSrc} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-md font-semibold text-on-surface">{selected.name}</p>
                <p className="text-xs text-on-surface-variant">{selected.firmName}</p>
              </div>
            </div>
          }
          onSend={async (text) => {
            await teamChatService.send(selected.firmId, selected.lawyerId, text);
            await load();
          }}
        />
      ) : failed ? (
        <div role="alert" className="m-auto flex flex-col items-center gap-3 px-4 text-center">
          <p className="text-body-md text-error">{t.error}</p>
          <button type="button" onClick={() => void load()} className="min-h-11 rounded-lg border border-outline-variant px-3 text-body-sm font-semibold text-on-surface hover:bg-surface-container">{t.retry}</button>
        </div>
      ) : (
        <p className="m-auto px-4 text-center text-body-md text-on-surface-variant">{dictionary.common.loading}</p>
      )}
    </ChatLayout>
  );
}
