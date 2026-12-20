"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { LawyerMessagesContent } from "@/features/chat/LawyerMessagesContent";
import { TeamMessagesContent } from "@/features/chat/TeamMessagesContent";
import { teamChatService, type TeamContact } from "@/features/chat/chat.service";
import { usePolling } from "@/features/chat/usePolling";
import { useI18n } from "@/i18n/I18nProvider";

type Tab = "clients" | "team";

/** Mensajes del abogado: clientes y compañeros en pestañas separadas, para no confundir a quién se escribe. */
export function LawyerMessagesSection() {
  // ?equipo=<despacho>-<abogado> llega desde la tabla de equipo o desde un aviso
  const linkedKey = useSearchParams().get("equipo");
  // Se remonta si cambia: pestaña y conversación abierta parten de ese valor
  return <MessagesTabs key={linkedKey ?? ""} linkedKey={linkedKey} />;
}

function MessagesTabs({ linkedKey }: { linkedKey: string | null }) {
  const { dictionary } = useI18n();
  const t = dictionary.chat;
  const [tab, setTab] = useState<Tab>(linkedKey ? "team" : "clients");
  const [contacts, setContacts] = useState<TeamContact[]>([]);

  const load = useCallback(async () => {
    try {
      setContacts(await teamChatService.list());
    } catch {
      // Sin compañeros la página sigue sirviendo para los clientes
    }
  }, []);

  usePolling(load);

  const unread = contacts.reduce((sum, contact) => sum + contact.unread, 0);
  const tabs: { id: Tab; label: string; unread: number }[] = [
    { id: "clients", label: t.tabClients, unread: 0 },
    { id: "team", label: t.tabTeam, unread },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {contacts.length > 0 ? (
        <div role="group" aria-label={t.tabsLabel} className="grid grid-cols-2 gap-1 self-stretch rounded-xl bg-surface-container-low p-1 sm:self-start">
          {tabs.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={tab === option.id}
              onClick={() => setTab(option.id)}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-body-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary ${tab === option.id ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}
            >
              {option.label}
              {option.unread > 0 ? (
                <span className="min-w-6 rounded-full bg-error px-1.5 text-center text-xs leading-6 tabular-nums text-on-error">
                  {option.unread}
                  <span className="sr-only"> {t.unread}</span>
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
      {tab === "team" && contacts.length > 0 ? (
        <TeamMessagesContent contacts={contacts} onRefresh={load} initialKey={linkedKey} />
      ) : (
        <LawyerMessagesContent />
      )}
    </div>
  );
}
