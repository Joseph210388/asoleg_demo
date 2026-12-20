"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FirmActiveSwitch } from "@/features/profesional/despacho/FirmActiveSwitch";
import { FirmDeleteButton } from "@/features/profesional/despacho/FirmDeleteButton";
import { LeaveFirmButton } from "@/features/profesional/despacho/LeaveFirmButton";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import type { ProfesionalFirm } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

/** Despacho sin acceso por el plan (bloqueado o plaza suspendida): en gris y con la salida posible. */
export function LockedFirmCard({ firm, onUpgrade }: { firm: ProfesionalFirm; onUpgrade?: () => void }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { refresh } = useProfesionalResumen();
  // La plaza suspendida depende del plan del titular: no se arregla mejorando el propio
  const suspended = firm.suspended && !firm.locked;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-dashed border-outline-variant bg-surface-container p-5 sm:flex-row sm:items-center sm:p-6">
      <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-surface-container-high text-on-surface-variant">
        <MaterialIcon name="lock" className="text-2xl" />
      </span>
      <div className="min-w-0 flex-1 text-on-surface-variant">
        <h2 className="font-display-lg text-headline-sm">
          {firm.name} <span className="ml-1 text-label-caps uppercase">{suspended ? t.firmSuspended : t.firmLocked}</span>
        </h2>
        <p className="text-body-md">{suspended ? t.firmSuspendedHint : t.firmLockedHint}</p>
        {/* El titular puede eliminarlo, o activarlo si libera una plaza */}
        {firm.isOwner && !suspended ? (
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <FirmActiveSwitch firm={firm} />
            <FirmDeleteButton firm={firm} />
          </div>
        ) : null}
      </div>
      {suspended ? (
        <LeaveFirmButton firm={firm} onLeft={() => void refresh()} />
      ) : onUpgrade ? (
        <button type="button" onClick={onUpgrade} className="min-h-11 rounded-lg bg-primary-container px-5 text-body-md font-semibold text-on-primary">
          {t.upgradeMenu}
        </button>
      ) : null}
    </article>
  );
}
