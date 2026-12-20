import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { clientChatService, lawyerChatService, teamChatService, teamContactKey } from "@/features/chat/chat.service";
import { usePolling } from "@/features/chat/usePolling";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

/** Lo lanzan las páginas de mensajes al refrescarse, para que el contador no vaya por detrás. */
export const CHAT_CHANGED_EVENT = "asoleg-chat-changed";

type Pending = { id: number | string; unread: number; name: string; area: string; href?: string };

/** Cuenta los mensajes sin leer y avisa con un toast de los que van llegando. */
function useChatNotifications(enabled: boolean, fetchPending: () => Promise<Pending[]>, href: string): number {
  const router = useRouter();
  const { dictionary } = useI18n();
  const t = dictionary.chat;
  const [total, setTotal] = useState(0);
  // null hasta la primera carga: al entrar solo se cuenta, no se avisa de lo que ya estaba
  const previous = useRef<Map<Pending["id"], number> | null>(null);

  const load = useCallback(async () => {
    if (!enabled) return;
    try {
      const chats = await fetchPending();
      const before = previous.current;
      if (before) {
        chats
          .filter((chat) => chat.unread > (before.get(chat.id) ?? 0))
          .forEach((chat) =>
            // El mismo id en las dos copias del menú (móvil y escritorio) evita avisos repetidos
            toastService.info(t.newMessage.replace("{name}", chat.name), {
              id: `chat-${chat.id}`,
              description: chat.area,
              duration: 6000,
              action: { label: t.view, onClick: () => router.push(chat.href ?? href) },
            }),
          );
      }
      previous.current = new Map(chats.map((chat) => [chat.id, chat.unread]));
      setTotal(chats.reduce((sum, chat) => sum + chat.unread, 0));
    } catch {
      // Sin contador la página sigue funcionando
    }
  }, [enabled, fetchPending, href, router, t.newMessage, t.view]);

  usePolling(load);

  useEffect(() => {
    const onChange = () => void load();
    window.addEventListener(CHAT_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(CHAT_CHANGED_EVENT, onChange);
  }, [load]);

  return total;
}

export function useClientChatNotifications(enabled: boolean): number {
  const { locale } = useI18n();
  const fetchPending = useCallback(
    async () =>
      (await clientChatService.list(locale)).map((chat) => ({ id: chat.id, unread: chat.unread, name: chat.firmName, area: chat.area ?? "" })),
    [locale],
  );
  return useChatNotifications(enabled, fetchPending, "/cliente/mensajes");
}

export function useLawyerChatNotifications(enabled: boolean): number {
  const { locale } = useI18n();
  const fetchPending = useCallback(
    async () => {
      const [clients, team] = await Promise.all([lawyerChatService.list(locale), teamChatService.list()]);
      return [
        ...clients.conversations
          // Las que no puede atender no cuentan: nunca podría quitarse el aviso
          .filter((chat) => chat.state === "mine" || chat.canTake)
          .map((chat) => ({ id: chat.id, unread: chat.unread, name: chat.clientName || chat.clientEmail || "", area: chat.area ?? "" })),
        ...team.map((contact) => ({ id: teamContactKey(contact), unread: contact.unread, name: contact.name, area: contact.firmName, href: `/profesional/mensajes?equipo=${teamContactKey(contact)}` })),
      ];
    },
    [locale],
  );
  return useChatNotifications(enabled, fetchPending, "/profesional/mensajes");
}
