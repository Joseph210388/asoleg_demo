"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { formatChatDate } from "@/features/chat/ChatLayout";
import { lawyerChatService, type LawyerChat } from "@/features/chat/chat.service";
import { usePolling } from "@/features/chat/usePolling";
import { FirmCard } from "@/features/profesional/despacho/FirmCard";
import { useI18n } from "@/i18n/I18nProvider";

/** Consultas de este despacho que el abogado puede coger ahora mismo. */
export function FirmPendingChats({ firmId }: { firmId: number }) {
  const { locale, dictionary } = useI18n();
  const t = dictionary.chat;
  // null mientras carga por primera vez
  const [chats, setChats] = useState<LawyerChat[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [enabled, setEnabled] = useState(true);

  const load = useCallback(async () => {
    try {
      const { enabled: chatEnabled, conversations } = await lawyerChatService.list(locale);
      setEnabled(chatEnabled);
      setChats(conversations.filter((chat) => chat.firmId === firmId && chat.canTake));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [firmId, locale]);

  usePolling(load);

  // Sin chat en el plan, «no hay consultas» daría a entender que nadie escribe
  if (!enabled) return null;

  const message = chats === null ? (failed ? t.error : dictionary.common.loading) : chats.length === 0 ? t.pendingEmpty : null;

  return (
    <FirmCard title={t.pendingTitle}>
      {message ? (
        <p role="status" className="border-t border-outline-variant/60 pt-4 text-body-md text-on-surface-variant">{message}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-outline-variant/60 border-t border-outline-variant/60">
          {chats?.map((chat) => (
            <li key={chat.id}>
              <Link href={`/profesional/mensajes?consulta=${chat.id}`} className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-3 outline-none transition-colors hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary">
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex items-baseline gap-2">
                    <span className="min-w-0 flex-1 truncate text-body-md font-semibold text-on-surface">{chat.clientName || chat.clientEmail}</span>
                    <span className="shrink-0 text-xs tabular-nums text-on-surface-variant">{formatChatDate(chat.lastMessageAt, locale)}</span>
                  </span>
                  {chat.lastMessage ? <span className="truncate text-sm text-on-surface-variant">{chat.lastMessage}</span> : null}
                  {chat.area ? <span className="w-fit rounded-md bg-surface-container px-2 py-0.5 text-xs text-on-surface">{chat.area}</span> : null}
                </span>
                <MaterialIcon name="chevron_right" className="shrink-0 text-xl text-on-surface-variant" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </FirmCard>
  );
}
