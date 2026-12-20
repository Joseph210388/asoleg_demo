"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { IdentityCheck } from "@/features/admin/abogados/IdentityCheck";
import {
  FichaDialog,
  FichaField,
  fichaButtonClass,
  fichaInputClass,
  fichaLabelClass,
} from "@/features/admin/shared/FichaDialog";
import { FichaNotice } from "@/features/admin/shared/FichaNotice";
import { FichaTabPanel } from "@/features/admin/shared/FichaTabPanel";
import { FichaTabs } from "@/features/admin/shared/FichaTabs";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { FieldError } from "@/components/ui/FieldError";
import { useI18n } from "@/i18n/I18nProvider";
import { API_PATHS } from "@/lib/constants";
import { toastService } from "@/lib/toast.service";

export type Solicitud = {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  numColegiado: string;
  colegio: string | null;
  dni?: string | null;
  categoriaNombre: string | null;
  practica: string | null;
  provincia: string;
  ciudad: string;
  estado: string;
  denyReason: string | null;
  activatedAt: string | null;
  createdAt: string;
};

type SolicitudFichaProps = {
  solicitud: Solicitud;
  onClose: () => void;
  /** Se llama tras aprobar o denegar para refrescar las listas */
  onDone: () => void;
};

/** El mismo mínimo que exige el servidor */
const DENY_REASON_MIN = 10;

/** Todo lo que rellenó el abogado en "Eres abogado", con aprobar y denegar. */
export function SolicitudFicha({ solicitud, onClose, onDone }: SolicitudFichaProps) {
  const { dictionary, locale } = useI18n();
  const { table, common, lists } = dictionary.admin;
  const copy = lists.verificaciones;
  const fields = lists.abogados;
  const ficha = dictionary.admin.ficha;
  const [tab, setTab] = useState("info");
  const [denying, setDenying] = useState(false);
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [identityConfirmed, setIdentityConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);

  const fullName = `${solicitud.nombre} ${solicitud.apellidos}`.trim();

  const send = async (action: "aprobar" | "denegar", fallback: string, body?: unknown) => {
    setBusy(true);
    setConfirming(false);
    try {
      await adminRequest(`${API_PATHS.solicitudesProfesional}/${solicitud.id}/${action}`, "POST", body);
      toastService.success(action === "aprobar" ? fields.approvedToast : fields.deniedToast);
      onDone();
    } catch (caught) {
      toastService.error((caught as Error).message || fallback);
    } finally {
      setBusy(false);
    }
  };

  const pending = solicitud.estado === "pendiente";
  // El motivo de la denegación se escribe en Información
  const startDenying = () => {
    setTab("info");
    setDenying(true);
  };

  const deny = () => {
    void send("denegar", copy.denyError, { motivo: reason.trim() });
  };

  const footer =
    !pending ? null : denying ? (
      <>
        <button type="button" onClick={() => setDenying(false)} className={`${fichaButtonClass} border border-outline-variant text-on-surface`}>
          {copy.denyBack}
        </button>
        <button type="button" disabled={busy || reason.trim().length < DENY_REASON_MIN} onClick={deny} className={`${fichaButtonClass} bg-error text-on-error disabled:opacity-50`}>
          {copy.denyConfirm}
        </button>
      </>
    ) : (
      <>
        <button type="button" disabled={busy} onClick={startDenying} className={`${fichaButtonClass} border border-error text-error`}>
          {common.deny}
        </button>
        <button type="button" disabled={busy || !identityConfirmed} onClick={() => setConfirming(true)} className={`${fichaButtonClass} bg-primary-container text-on-primary disabled:opacity-50`}>
          {common.approve}
        </button>
      </>
    );

  return (
    <>
      <FichaDialog
        title={fields.applicationTitle}
        large
        toolbar={
          denying ? null : (
            <FichaTabs
              items={[
                { id: "info", label: ficha.tabInfo, icon: "info" },
                { id: "verification", label: ficha.tabVerification, icon: "verified_user" },
              ]}
              current={tab}
              onChange={setTab}
            />
          )
        }
        onClose={onClose}
        footer={footer}
      >
        <FichaTabPanel active={tab === "verification"}>
          <IdentityCheck
            firstName={solicitud.nombre}
            lastName={solicitud.apellidos}
            barNumber={solicitud.numColegiado}
            barAssociation={solicitud.colegio}
            confirmation={pending ? { checked: identityConfirmed, onChange: setIdentityConfirmed } : undefined}
          />
        </FichaTabPanel>
        <FichaTabPanel active={tab === "info"}>
        {pending && !denying && !identityConfirmed ? (
          <FichaNotice text={ficha.identityRequiredToApprove} action={ficha.goToVerification} onAction={() => setTab("verification")} />
        ) : null}
        <FichaField label={dictionary.admin.ficha.firstName} value={solicitud.nombre} />
        <FichaField label={dictionary.admin.ficha.lastName} value={solicitud.apellidos} />
        <FichaField label={table.email} value={solicitud.email} />
        <FichaField label={dictionary.admin.ficha.nationalId} value={solicitud.dni ?? null} />
        <FichaField label={dictionary.admin.ficha.barAssociation} value={solicitud.colegio} />
        <FichaField label={table.colegiado} value={solicitud.numColegiado} />
        <FichaField label={table.city} value={solicitud.ciudad} />
        <FichaField label={fields.province} value={solicitud.provincia} />
        <FichaField label={table.specialty} value={solicitud.categoriaNombre} />
        <FichaField label={table.date} value={new Date(solicitud.createdAt).toLocaleDateString(locale === "en" ? "en-GB" : "es-ES")} />
        <FichaField label={fields.practice} value={solicitud.practica} wide />
        {solicitud.denyReason ? <FichaField label={copy.denyReasonLabel} value={solicitud.denyReason} wide /> : null}
        {denying ? (
          <label className={`${fichaLabelClass} sm:col-span-2`}>
            {copy.denyReasonLabel}
            <textarea
              autoFocus
              required
              minLength={DENY_REASON_MIN}
              rows={4}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={copy.denyReasonPlaceholder}
              className={fichaInputClass}
            />
            <FieldError />
            {reason.trim().length < DENY_REASON_MIN ? <span className="text-sm font-normal normal-case text-on-surface-variant">{copy.denyReasonRequired}</span> : null}
          </label>
        ) : null}
        </FichaTabPanel>
      </FichaDialog>

      <ConfirmDialog
        open={confirming}
        icon="check_circle"
        title={copy.approveTitle}
        message={copy.approveMessage.replace("{email}", solicitud.email).replace("{name}", fullName)}
        confirmLabel={copy.approveConfirm}
        onConfirm={() => void send("aprobar", copy.approveError, { identidadConfirmada: true })}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
