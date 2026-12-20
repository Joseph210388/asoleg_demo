"use client";

import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { profesionalPanelService } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate } from "@/lib/format-date";
import { toastService } from "@/lib/toast.service";

const buttonClass = "min-h-11 flex-1 rounded-lg px-5 text-body-md font-semibold disabled:opacity-60 sm:flex-none";

/** Invitaciones recibidas para unirse al despacho de otro abogado. */
export function InvitationsNotice() {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const { resumen, refresh } = useProfesionalResumen();
  const [busyId, setBusyId] = useState<number | null>(null);

  const invitations = resumen?.invitations ?? [];
  if (invitations.length === 0) return null;

  const answer = async (id: number, accept: boolean) => {
    setBusyId(id);
    try {
      await profesionalPanelService.answerInvitation(id, accept);
      if (accept) toastService.success(t.invitationAccepted);
    } catch {
      toastService.error(t.invitationError);
    } finally {
      // Se vuelve a leer también si falla: la invitación puede haber caducado o anulado
      await refresh();
      setBusyId(null);
    }
  };

  return (
    <ul className="flex flex-col gap-3">
      {invitations.map((invitation) => (
        <li key={invitation.id} className="flex flex-col gap-4 rounded-2xl border border-secondary/35 bg-secondary-container/30 p-4 sm:flex-row sm:items-center sm:p-6">
          <MaterialIcon name="group_add" className="shrink-0 text-3xl text-on-secondary-container" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display-lg text-headline-sm text-on-surface">{t.invitationTitle}</h2>
            <p className="text-body-md text-on-surface">
              {t.invitationBody.replace("{inviter}", invitation.invitedBy).replace("{firm}", invitation.firmName)}
            </p>
            <p className="text-sm text-on-surface-variant">
              {[invitation.city, t.inviteExpires.replace("{date}", formatDate(invitation.expiresAt, locale))].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={busyId !== null} onClick={() => void answer(invitation.id, false)} className={`${buttonClass} border border-outline-variant bg-surface-container-lowest text-on-surface`}>
              {t.invitationReject}
            </button>
            <button type="button" disabled={busyId !== null} onClick={() => void answer(invitation.id, true)} className={`${buttonClass} bg-primary-container text-on-primary`}>
              {t.invitationAccept}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
