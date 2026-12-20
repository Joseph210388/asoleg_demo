"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getBufeteDetailPath } from "@/features/bufetes/bufete-routes";
import { ChatEmptyState } from "@/features/chat/ChatEmptyState";
import { ChatAvatar, ChatLayout, formatChatDate } from "@/features/chat/ChatLayout";
import { ChatListFilters, type ChatListFilter } from "@/features/chat/ChatListFilters";
import { ChatThread } from "@/features/chat/ChatThread";
import { clientChatService, type ClientChat, type ClientChatDetail } from "@/features/chat/chat.service";
import { CHAT_CHANGED_EVENT } from "@/features/chat/useChatNotifications";
import { usePolling } from "@/features/chat/usePolling";
import { useI18n } from "@/i18n/I18nProvider";
import { normalizeText } from "@/lib/normalize-text";

const FILTERS: Record<ChatListFilter, (chat: ClientChat) => boolean> = {
  all: () => true,
  unread: (chat) => chat.unread > 0,
  closed: (chat) => chat.closed,
};

/** «Mis mensajes»: todas las conversaciones del cliente con despachos. */
export function ClientMessagesContent() {
  const { locale, dictionary } = useI18n();
  const t = dictionary.chat;
  const [chats, setChats] = useState<ClientChat[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<ClientChatDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ChatListFilter>("all");

  const load = useCallback(async () => {
    try {
      // Primero la abierta: al pedirla queda leída y la lista ya lo refleja
      const open = selectedId === null ? null : await clientChatService.get(selectedId, locale);
      setDetail(open);
      setChats(await clientChatService.list(locale));
      setFailed(false);
      window.dispatchEvent(new Event(CHAT_CHANGED_EVENT));
    } catch {
      setFailed(true);
    }
  }, [selectedId, locale]);

  usePolling(load);

  const all = chats ?? [];
  const search = normalizeText(query);
  // La abierta no se quita nunca: al leerla deja de estar «sin leer» y desaparecería delante de quien la lee
  const matches = (chat: ClientChat) =>
    chat.id === selectedId || FILTERS[filter](chat) && normalizeText([chat.firmName, chat.area, chat.lawyerName, chat.lastMessage].filter(Boolean).join(" ")).includes(search);
  const counts = {
    all: all.length,
    unread: all.filter(FILTERS.unread).length,
    closed: all.filter(FILTERS.closed).length,
  };
  const status = (chat: ClientChat) => {
    if (chat.closed) return { label: t.closed, tone: "muted" as const };
    return chat.lawyerName ? { label: t.statusActive, tone: "own" as const } : { label: t.statusWaiting, tone: "muted" as const };
  };

  const items = all.filter(matches).map((chat) => ({
    id: chat.id,
    title: chat.firmName,
    name: chat.firmName,
    avatar: { imageUrl: chat.imageUrl },
    status: status(chat),
    subtitle: chat.area ?? "",
    preview: chat.lastMessage ?? "",
    date: formatChatDate(chat.lastMessageAt, locale),
    unread: chat.unread,
  }));

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-margin py-8">
      <h1 className="font-display-lg text-headline-md font-semibold text-primary">{t.clientTitle}</h1>
      {failed && (selectedId === null || detail?.id === selectedId) ? <p role="alert" className="text-body-md text-error">{t.error}</p> : null}
      {chats === null ? (
        failed ? null : <p className="text-body-md text-on-surface-variant">{dictionary.common.loading}</p>
      ) : chats.length === 0 ? (
        <div className="flex min-h-80 rounded-2xl border border-outline-variant/70 bg-surface-container-lowest">
          <ChatEmptyState
            icon="forum"
            text={t.clientEmpty}
            action={
              <Link href="/busqueda" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-container px-5 text-body-sm font-semibold text-on-primary outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                <MaterialIcon name="search" className="text-xl" />
                {t.findFirm}
              </Link>
            }
          />
        </div>
      ) : (
        <ChatLayout
          className="h-[75dvh] md:max-h-[52rem]"
          toolbar={<ChatListFilters query={query} onQueryChange={setQuery} value={filter} onChange={setFilter} counts={counts} />}
          emptyList={
            <div className="flex flex-col items-center gap-2">
              <p>{t.noChatsMatch}</p>
              <button type="button" onClick={() => { setQuery(""); setFilter("all"); }} className="min-h-11 rounded-lg px-4 font-semibold text-primary outline-none hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary">
                {t.showAllChats}
              </button>
            </div>
          }
          items={items} selectedId={selectedId} onSelect={(id) => { setDetail(null); setSelectedId(id); }}>
          {detail && detail.id === selectedId ? (
            <ChatThread
              side="client"
              avatars={{ lawyer: { name: detail.firmName, imageUrl: detail.imageUrl } }}
              messages={detail.messages}
              readAt={detail.readAt}
              header={
                <div className="flex items-center gap-3">
                  <ChatAvatar name={detail.firmName} imageUrl={detail.imageUrl} />
                  <div className="min-w-0 flex-1">
                    <Link href={getBufeteDetailPath(detail.firmRef)} className="flex min-h-11 w-fit max-w-full items-center gap-1 rounded-lg text-body-md font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary">
                      <span className="min-w-0 truncate">{detail.firmName}</span>
                      <MaterialIcon name="chevron_right" className="shrink-0 text-xl" />
                    </Link>
                    <p className="text-xs text-on-surface-variant">
                      {[detail.area, detail.lawyerName ? t.attendedBy.replace("{name}", detail.lawyerName) : t.waiting].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </div>
              }
              onSend={detail.canSend ? async (text) => { await clientChatService.send(detail.id, text); await load(); } : undefined}
              notice={detail.closed ? t.closedNotice : t.unavailableNotice}
            />
          ) : (
            <p role={failed ? "alert" : undefined} className="m-auto px-4 text-center text-body-md text-on-surface-variant">{failed ? t.error : dictionary.common.loading}</p>
          )}
        </ChatLayout>
      )}
    </section>
  );
}
