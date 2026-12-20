"use client";

import { useId, useState, type FormEvent } from "react";
import { MessageMemberLink } from "@/features/chat/MessageMemberLink";
import { useTeamContacts } from "@/features/chat/use-team-contacts";
import { DataTable, type DataTableColumn } from "@/shared/table";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { TruncatedText } from "@/components/ui/TruncatedText";
import { FirmCard } from "@/features/profesional/despacho/FirmCard";
import { inputClass, labelClass } from "@/features/profesional/despacho/firm-field-styles";
import { LeaveFirmButton } from "@/features/profesional/despacho/LeaveFirmButton";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { PlanDialog } from "@/features/profesional/plan/PlanDialog";
import { profesionalPanelService, ProfesionalApiError, type ProfesionalFirmDetail, type ProfesionalMember } from "@/features/profesional/services/profesional-panel.service";
import { formatBarLicense } from "@/features/identity/bar-license";
import { getProfesionalToken } from "@/features/auth/profesional/profesional-session";
import { PrivateMediaImage } from "@/features/media/PrivateMediaImage";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { FieldError } from "@/components/ui/FieldError";
import { findApiErrorField } from "@/lib/field-errors";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate } from "@/lib/format-date";
import { getInitials } from "@/lib/get-initials";
import { toastService } from "@/lib/toast.service";
import { useFormComplete } from "@/lib/use-form-complete";

type FirmTeamCardProps = {
  firm: ProfesionalFirmDetail;
  onChange: (firm: ProfesionalFirmDetail) => void;
  onLeft: () => void;
};

/** Hasta esta cantidad de abogados el equipo se abarca de un vistazo y un buscador sobra. */
const MEMBERS_WITHOUT_SEARCH = 10;

/** Equipo del despacho: miembros, invitaciones y plazas del plan. */
export function FirmTeamCard({ firm, onChange, onLeft }: FirmTeamCardProps) {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const { resumen } = useProfesionalResumen();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const emailId = useId();
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<ProfesionalMember | null>(null);
  const [planOpen, setPlanOpen] = useState(false);
  const { formRef, complete } = useFormComplete();
  const contacts = useTeamContacts().filter((contact) => contact.firmId === firm.id);

  const { seats, invitations, canEdit } = firm;
  const noTeamPlan = seats !== null && seats.max === 1;
  const full = seats !== null && seats.max !== -1 && seats.used >= seats.max;
  // Con las plazas llenas aún se puede llevar a otro despacho propio a quien ya está en el equipo
  const severalOffices = (resumen?.firms.filter((office) => office.isOwner && !office.locked).length ?? 0) > 1;
  const canInvite = canEdit && !noTeamPlan && (!full || severalOffices);

  const roleOf = (member: ProfesionalMember) => (member.isFounder ? t.roleFounder : t.roleMember);
  const badgeOf = (member: ProfesionalMember) =>
    member.suspended || member.verified ? (
      <span className={`inline-block rounded-full border px-3 py-1 text-label-caps ${member.suspended ? "border-outline-variant bg-surface-container text-on-surface-variant" : `border-transparent ${verifiedToneClass}`}`}>
        {member.suspended ? t.memberSuspended : t.verifiedLabel}
      </span>
    ) : null;

  const emailLineOf = (member: ProfesionalMember) =>
    member.email ? <TruncatedText className="text-sm text-on-surface-variant">{member.email}</TruncatedText> : null;

  const actionsColumn: DataTableColumn<ProfesionalMember> = {
    id: "actions",
    header: <span className="sr-only">{t.teamColActions}</span>,
    cell: (member) => {
      const contact = contacts.find((item) => item.lawyerId === member.id);
      return (
        // En estrecho se apilan: dos columnas de botones dejarían sin sitio al nombre
        <div className="flex w-max flex-col @lg:flex-row">
          {contact ? <MessageMemberLink contact={contact} /> : null}
          {canEdit && !member.isFounder ? (
            <button type="button" disabled={busy} onClick={() => setRemoving(member)} aria-label={`${t.memberRemove}: ${member.fullName}`} title={t.memberRemove} className="flex size-9 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container hover:text-error pointer-coarse:size-11">
              <MaterialIcon name="person_remove" className="text-xl" />
            </button>
          ) : null}
        </div>
      );
    },
  };

  // Los umbrales equivalen a las container queries @lg (32rem) y @2xl (42rem)
  const columns: DataTableColumn<ProfesionalMember>[] = [
    {
      id: "lawyer",
      header: t.teamColLawyer,
      rowHeader: true,
      // Se queda con el ancho sobrante y recorta cada línea por separado
      truncate: false,
      cellClassName: "w-full max-w-0 [--cell-max:100%] @2xl:min-w-56",
      cell: (member, { isFolded }) => (
        <span className="flex items-center gap-3">
          <span aria-hidden className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-container text-sm font-semibold text-on-surface-variant">
            <PrivateMediaImage mediaUrl={member.fotoUrl} getToken={getProfesionalToken} className="size-full object-cover" fallback={getInitials(member.fullName)} />
          </span>
          {isFolded("role") ? (
            // En estrecho no caben columnas: los datos bajan a líneas propias, cada una recortada
            <div className="min-w-0 flex-1">
              <TruncatedText className="font-semibold text-on-surface">{member.fullName}</TruncatedText>
              {emailLineOf(member)}
              <TruncatedText className="text-sm text-on-surface-variant">{[roleOf(member), member.specialties.join(", ")].filter(Boolean).join(" · ")}</TruncatedText>
              <TruncatedText className="text-sm text-on-surface-variant">{formatBarLicense(member.barAssociation, member.barNumber)}</TruncatedText>
              {isFolded("status") ? <div className="mt-1">{badgeOf(member)}</div> : null}
            </div>
          ) : (
            // Con sitio, nombre y colegiación comparten línea para que la fila tenga la altura de una
            <div className="min-w-0 flex-1">
              <TruncatedText>
                <span className="font-semibold text-on-surface">{member.fullName}</span>
                <span className="text-sm text-on-surface-variant"> · {formatBarLicense(member.barAssociation, member.barNumber)}</span>
              </TruncatedText>
              {isFolded("email") ? emailLineOf(member) : null}
            </div>
          )}
        </span>
      ),
    },
    // El servidor solo manda el correo a quien gestiona el despacho
    ...(canEdit ? [{ id: "email", header: t.teamColEmail, minContainerWidth: 960, cellClassName: "[--cell-max:14rem]", cell: (member: ProfesionalMember) => member.email || "—" }] : []),
    { id: "role", header: t.teamColRole, minContainerWidth: 672, cell: roleOf },
    { id: "specialties", header: t.specialtiesTitle, minContainerWidth: 672, cellClassName: "[--cell-max:12rem]", cell: (member) => member.specialties.join(", ") || "—" },
    { id: "status", header: t.teamColStatus, minContainerWidth: 512, cell: badgeOf },
    ...(contacts.length > 0 || canEdit ? [actionsColumn] : []),
  ];

  /** `handleError` devuelve true si ya ha pintado el error en su campo y sobra el toast */
  const run = async (action: () => Promise<ProfesionalFirmDetail>, errorText: string, handleError?: (error: unknown) => boolean) => {
    setBusy(true);
    try {
      onChange(await action());
      return true;
    } catch (error) {
      if (!handleError?.(error)) toastService.error(errorText);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const invite = async (event: FormEvent) => {
    event.preventDefault();
    setEmailError(null);
    const showEmailError = (error: unknown) => {
      if (!(error instanceof ProfesionalApiError) || findApiErrorField(error.message) !== "email") return false;
      // El servidor habla en castellano: el aviso de «sin abogado verificado» se muestra en el idioma de la web
      setEmailError(/abogado verificado con ese correo/i.test(error.message) ? t.inviteNotFound : error.message);
      return true;
    };
    if (await run(() => profesionalPanelService.inviteLawyer(firm.id, email, locale), t.inviteError, showEmailError)) {
      setEmail("");
      toastService.success(t.inviteSent);
    }
  };

  const remove = () => {
    if (!removing) return;
    const lawyerId = removing.id;
    setRemoving(null);
    void run(() => profesionalPanelService.removeMember(firm.id, lawyerId, locale), t.genericError);
  };

  return (
    <FirmCard
      title={t.teamTitle}
      intro={t.teamIntro}
      aside={
        !canEdit && !firm.isFounder && !firm.isOwner ? (
          <LeaveFirmButton firm={firm} onLeft={onLeft} />
        ) : canEdit && seats && seats.max > 1 ? (
          <p className="text-body-md text-on-surface-variant">{t.teamSeats.replace("{used}", String(seats.used)).replace("{max}", String(seats.max))}</p>
        ) : null
      }
    >
      {/* Invitar (o el motivo por el que no se puede) va antes de la tabla: abajo quedaba escondido con equipos largos */}
      {canEdit && (noTeamPlan || full) ? (
        <div className="flex flex-col gap-3 rounded-lg bg-surface-container px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-body-md text-on-surface-variant">{noTeamPlan ? t.teamUpgrade : t.teamFull}</p>
          {resumen?.planChangeEnabled && resumen.plan ? (
            <button type="button" onClick={() => setPlanOpen(true)} className="min-h-11 shrink-0 rounded-lg bg-primary-container px-5 text-body-md font-semibold text-on-primary">
              {t.upgradeMenu}
            </button>
          ) : null}
        </div>
      ) : null}

      {canInvite ? (
        <div className="@container">
        <form ref={formRef} onSubmit={invite} className="flex flex-col gap-1.5">
          <label htmlFor={emailId} className={labelClass}>
            {t.inviteEmail}
          </label>
          {/* items-start: el mensaje de error alarga la columna del input y no debe arrastrar al botón */}
          <div className="flex flex-col gap-3 @lg:flex-row @lg:items-start">
          <div className="min-w-0 @lg:flex-1">
            <input id={emailId} type="email" className={inputClass} value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={255} />
            <FieldError error={emailError} />
          </div>
          <button type="submit" disabled={busy || !complete} className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary-container px-5 text-body-md font-semibold text-on-primary disabled:opacity-60">
            <MaterialIcon name="person_add" className="text-lg" />
            {t.inviteLawyer}
          </button>
          </div>
        </form>
        </div>
      ) : null}

      {invitations.length > 0 ? (
        <div>
          <p className="text-label-caps uppercase text-on-surface-variant">{t.invitePending}</p>
          <ul className="divide-y divide-outline-variant/60">
            {invitations.map((invitation) => (
              <li key={invitation.id} className="flex items-center gap-3 py-2">
                <MaterialIcon name="schedule" className="shrink-0 text-lg text-on-surface-variant" />
                <div className="min-w-0 flex-1">
                  <p className="break-all text-body-md text-on-surface">{invitation.email}</p>
                  <p className="text-sm text-on-surface-variant">{t.inviteExpires.replace("{date}", formatDate(invitation.expiresAt, locale))}</p>
                </div>
                <button type="button" disabled={busy} onClick={() => void run(() => profesionalPanelService.cancelInvitation(firm.id, invitation.id, locale), t.genericError)} aria-label={`${t.inviteCancel}: ${invitation.email}`} title={t.inviteCancel} className="flex size-11 shrink-0 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container hover:text-error">
                  <MaterialIcon name="close" className="text-xl" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Con poco ancho, rol, especialidades y estado se pliegan debajo del nombre en lugar de estrujar la tabla */}
      <DataTable
        tableId="firm-team"
        variant="plain"
        caption={t.teamTitle}
        columns={columns}
        rows={firm.members}
        getRowKey={(member) => member.id}
        totalLabel={t.statsTeamTotal}
        searchable={firm.members.length > MEMBERS_WITHOUT_SEARCH}
        getSearchText={(member) => [member.fullName, member.email, roleOf(member), ...member.specialties].filter(Boolean).join(" ")}
        minTableWidthClassName=""
        maxBodyHeightClassName="max-h-[28rem]"
      />

      <ConfirmDialog
        open={removing !== null}
        icon="person_remove"
        title={t.memberRemoveTitle}
        message={t.memberRemoveBody.replace("{name}", removing?.fullName ?? "")}
        confirmLabel={t.memberRemove}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      />
      {planOpen && resumen?.plan ? <PlanDialog currentPlan={resumen.plan.name} onClose={() => setPlanOpen(false)} /> : null}
    </FirmCard>
  );
}
