"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { ChatFirmFilter } from "@/features/chat/ChatFirmFilter";
import { ChatAvatar, ChatLayout, formatChatDate } from "@/features/chat/ChatLayout";
import { ChatThread } from "@/features/chat/ChatThread";
import { lawyerChatService, type LawyerChat, type LawyerChatDetail } from "@/features/chat/chat.service";
import { CHAT_CHANGED_EVENT } from "@/features/chat/useChatNotifications";
import { usePolling } from "@/features/chat/usePolling";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { PlanDialog } from "@/features/profesional/plan/PlanDialog";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

const actionClass = "min-h-11 rounded-lg border border-outline-variant px-3 text-body-sm font-semibold text-on-surface hover:bg-surface-container";

/** «Mensajes» del portal del abogado. Qué conversaciones llegan lo decide el servidor. */
export function LawyerMessagesContent() {
  const { locale, dictionary } = useI18n();
  const t = dictionary.chat;
  const { resumen } = useProfesionalResumen();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [chats, setChats] = useState<LawyerChat[]>([]);
  // Se puede llegar desde la ficha del despacho apuntando a una consulta concreta
  const searchParams = useSearchParams();
  const [selectedId, setSelectedId] = useState<number | null>(() => Number(searchParams.get("consulta")) || null);
  // Elegir en el desplegable no hace nada: con teclado, cada flecha cambia el valor
  const [assigneeId, setAssigneeId] = useState<number | null>(null);
  const [assignee, setAssignee] = useState<{ id: number; name: string } | null>(null);
  const [detail, setDetail] = useState<LawyerChatDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [detailFailed, setDetailFailed] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [firmId, setFirmId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      if (selectedId !== null) {
        // Si falla un refresco se conserva lo que ya se estaba leyendo
        const open = await lawyerChatService.get(selectedId, locale).catch(() => null);
        if (open) setDetail(open);
        setDetailFailed(open === null);
      }
      const data = await lawyerChatService.list(locale);
      setEnabled(data.enabled);
      setChats(data.conversations);
      // Si entretanto la cogió un compañero, deja de estar en la lista: se vuelve a ella
      if (selectedId !== null && !data.conversations.some((chat) => chat.id === selectedId)) {
        toastService.info(t.chatUnavailable, { id: `chat-gone-${selectedId}` });
        setSelectedId(null);
      }
      setFailed(false);
      window.dispatchEvent(new Event(CHAT_CHANGED_EVENT));
    } catch {
      setFailed(true);
    }
  }, [selectedId, locale, t.chatUnavailable]);

  usePolling(load);

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch (error) {
      toastService.error(error instanceof Error ? error.message : t.error);
    }
    await load();
  };

  if (failed && enabled === null) return <p role="alert" className="text-body-md text-error">{t.error}</p>;
  if (enabled === null) return <p className="text-body-md text-on-surface-variant">{dictionary.common.loading}</p>;

  if (!enabled) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-6 text-center">
        <MaterialIcon name="lock" className="text-4xl text-outline" />
        <h2 className="text-body-md font-semibold text-on-surface">{t.lockedTitle}</h2>
        <p className="max-w-md text-body-md text-on-surface-variant">{t.lockedText}</p>
        {resumen?.plan && resumen.planChangeEnabled ? (
          <button type="button" onClick={() => setPlanOpen(true)} className="min-h-11 rounded-lg bg-primary-container px-5 text-body-sm font-semibold text-on-primary">
            {dictionary.professional.upgradeMenu}
          </button>
        ) : null}
        {planOpen && resumen?.plan ? <PlanDialog currentPlan={resumen.plan.name} onClose={() => setPlanOpen(false)} /> : null}
      </section>
    );
  }

  if (chats.length === 0) return <p className="text-body-md text-on-surface-variant">{t.lawyerEmpty}</p>;

  // Si el despacho filtrado se queda sin consultas, se vuelve a enseñar todo
  const activeFirm = chats.some((chat) => chat.firmId === firmId) ? firmId : null;
  const severalFirms = new Set(chats.map((chat) => chat.firmId)).size > 1;
  // El administrador distingue las conversaciones por cliente, y la etiqueta le dice quién las lleva
  const status = (chat: LawyerChat) =>
    chat.closed ? t.closed : chat.state === "mine" ? t.mine : chat.state === "free" ? t.free : t.attendedBy.replace("{name}", chat.lawyerName ?? "");

  const items = chats.filter((chat) => activeFirm === null || chat.firmId === activeFirm).map((chat) => ({
    id: chat.id,
    title: chat.clientName || chat.clientEmail || "",
    name: chat.clientName || chat.clientEmail || "",
    avatar: { badgeUrl: chat.imageUrl },
    subtitle: [chat.area, severalFirms ? chat.firmName : null].filter(Boolean).join(" · "),
    status: { label: status(chat), tone: chat.closed || chat.state === "taken" ? ("muted" as const) : chat.state === "free" ? ("attention" as const) : ("own" as const) },
    preview: chat.lastMessage ?? "",
    date: formatChatDate(chat.lastMessageAt, locale),
    unread: chat.unread,
  }));

  return (
    <>
      <div className={selectedId !== null ? "hidden md:block" : ""}>
        <ChatFirmFilter chats={chats} value={activeFirm} onChange={(next) => { setFirmId(next); setSelectedId(null); }} />
      </div>
      <ChatLayout className="flex-1" items={items} selectedId={selectedId} onSelect={(id) => { setAssigneeId(null); setDetail(null); setDetailFailed(false); setSelectedId(id); }}>
        {detail && detail.id === selectedId ? (
          <ChatThread
            side="lawyer"
            avatars={{
              client: { name: detail.clientName || detail.clientEmail || "" },
              lawyer: { name: detail.firmName, imageUrl: detail.imageUrl },
            }}
            messages={detail.messages}
            readAt={detail.readAt}
            header={
              <div className="flex flex-wrap items-center gap-3">
                <ChatAvatar name={detail.clientName || detail.clientEmail || ""} badgeUrl={detail.imageUrl} />
                <div className="min-w-40 flex-1">
                  <p className="text-body-md font-semibold text-on-surface">{detail.clientName || detail.clientEmail}</p>
                  <p className="break-words text-xs text-on-surface-variant">
                    {[detail.clientEmail, detail.area, detail.firmName].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {detail.state === "mine" && !detail.closed ? (
                  <div className="flex flex-wrap gap-2">
                    {detail.colleagues.length > 0 ? (
                      <label>
                        <span className="sr-only">{t.transferTo}</span>
                        <select
                          value=""
                          onChange={(event) => {
                            const lawyerId = Number(event.target.value);
                            setSelectedId(null);
                            void run(() => lawyerChatService.transfer(detail.id, lawyerId));
                          }}
                          className={`${actionClass} bg-surface-container-lowest`}
                        >
                          <option value="" disabled>{t.transferTo}</option>
                          {detail.colleagues.map((colleague) => (
                            <option key={colleague.id} value={colleague.id}>{colleague.name}</option>
                          ))}
                        </select>
                      </label>
                    ) : null}
                    <button type="button" onClick={() => setClosing(true)} className={actionClass}>
                      {t.close}
                    </button>
                  </div>
                ) : null}
                {detail.assignees.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                  <label>
                    <span className="sr-only">{t.assignTo}</span>
                    <select
                      value={detail.assignees.some((lawyer) => lawyer.id === assigneeId) ? String(assigneeId) : ""}
                      onChange={(event) => setAssigneeId(Number(event.target.value))}
                      className={`${actionClass} bg-surface-container-lowest`}
                    >
                      <option value="" disabled>{t.assignTo}</option>
                      {detail.assignees.map((lawyer) => (
                        <option key={lawyer.id} value={lawyer.id}>{lawyer.name}</option>
                      ))}
                    </select>
                  </label>
                  <button type="button" disabled={!detail.assignees.some((lawyer) => lawyer.id === assigneeId)} onClick={() => setAssignee(detail.assignees.find((lawyer) => lawyer.id === assigneeId) ?? null)} className={`${actionClass} disabled:opacity-40`}>
                    {t.assign}
                  </button>
                  </div>
                ) : null}
                {detail.canTake ? (
                  <button type="button" onClick={() => void run(() => lawyerChatService.take(detail.id))} className="min-h-11 self-start rounded-lg bg-primary-container px-5 text-body-sm font-semibold text-on-primary">
                    {t.take}
                  </button>
                ) : null}
              </div>
            }
            onSend={detail.state === "mine" && !detail.closed ? async (text) => { await lawyerChatService.send(detail.id, text); await load(); } : undefined}
            notice={detail.closed ? t.closedNotice : detail.state === "taken" ? t.adminReadOnly.replace("{name}", detail.lawyerName ?? "") : detail.canTake ? t.takeToReply : t.noSpecialty}
          />
        ) : (
          detailFailed ? (
            <div role="alert" className="m-auto flex flex-col items-center gap-3 px-4 text-center">
              <p className="text-body-md text-error">{t.error}</p>
              <button type="button" onClick={() => void load()} className={actionClass}>{t.retry}</button>
            </div>
          ) : (
            <p className="m-auto px-4 text-center text-body-md text-on-surface-variant">{dictionary.common.loading}</p>
          )
        )}
      </ChatLayout>

      <ConfirmDialog
        open={assignee !== null}
        title={t.assignTitle}
        message={t.assignConfirm.replace("{name}", assignee?.name ?? "")}
        confirmLabel={t.assign}
        icon="person_add"
        onConfirm={() => {
          const target = assignee;
          setAssignee(null);
          if (selectedId !== null && target) void run(() => lawyerChatService.assign(selectedId, target.id));
        }}
        onCancel={() => setAssignee(null)}
      />

      <ConfirmDialog
        open={closing}
        title={t.close}
        message={t.closeConfirm}
        confirmLabel={t.close}
        icon="task_alt"
        onConfirm={() => {
          setClosing(false);
          if (selectedId !== null) void run(() => lawyerChatService.close(selectedId));
        }}
        onCancel={() => setClosing(false)}
      />
    </>
  );
}
