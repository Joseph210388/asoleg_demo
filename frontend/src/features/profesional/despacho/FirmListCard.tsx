"use client";

import Link from "next/link";
import { getBufeteDetailPath } from "@/features/bufetes/bufete-routes";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FirmActiveSwitch } from "@/features/profesional/despacho/FirmActiveSwitch";
import { FirmDeleteButton } from "@/features/profesional/despacho/FirmDeleteButton";
import { PROFESIONAL_FIRM_HREF } from "@/features/profesional/layout/profesional-panel-sections";
import type { ProfesionalFirmCard } from "@/features/profesional/services/profesional-panel.service";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { useI18n } from "@/i18n/I18nProvider";
import { FirmLogoImage } from "@/features/profesional/despacho/FirmLogoImage";

/** Tarjeta de un despacho: portada, datos publicados y accesos a su ficha. */
export function FirmListCard({ firm }: { firm: ProfesionalFirmCard }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const modality = { presencial: t.modalityPresencial, online: t.modalityOnline, ambas: t.modalityAmbas }[firm.modality];
  const count = (value: number, one: string, many: string) => (value === 1 ? one : many.replace("{count}", String(value)));

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest shadow-sm md:flex-row">
      {/* En escritorio la imagen va en posición absoluta para que la altura la marquen los datos y no quede hueco debajo */}
      <div className="relative mx-auto mt-4 flex aspect-square w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary-container font-display-lg text-headline-md text-on-primary md:m-0 md:aspect-auto md:w-48 md:rounded-none lg:w-56">
        <FirmLogoImage firm={firm} className="absolute inset-0 size-full object-cover" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-3 border-b border-outline-variant/60 pb-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h2 className="font-display-lg text-headline-sm text-on-surface">{firm.name}</h2>
            <span className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-label-caps ${firm.verified ? verifiedToneClass : "bg-surface-container text-on-surface-variant"}`}>
              <MaterialIcon name={firm.verified ? "verified" : "schedule"} className="text-sm" />
              {firm.verified ? t.firmVerified : t.firmUnverified}
            </span>
            {firm.deactivated ? (
              <span className="flex items-center gap-1 rounded-lg bg-surface-container-high px-2.5 py-1 text-label-caps text-on-surface-variant">
                <MaterialIcon name="visibility_off" className="text-sm" />
                {t.firmDeactivated}
              </span>
            ) : null}
          </div>
          {firm.isOwner ? (
            <div className="ml-auto">
              <FirmActiveSwitch firm={firm} />
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-col gap-1.5 text-body-md text-on-surface-variant">
            <p className="flex items-start gap-2">
              <MaterialIcon name="location_on" className="shrink-0 text-lg" />
              {[firm.address, firm.city].filter(Boolean).join(", ")}
            </p>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="flex items-center gap-2">
                <MaterialIcon name="meeting_room" className="text-lg" />
                {modality}
              </span>
              <span className="flex items-center gap-2">
                <MaterialIcon name="group" className="text-lg" />
                {count(firm.memberCount, t.lawyersCountOne, t.lawyersCount)} · {count(firm.photoCount, t.photosCountOne, t.photosCount)}
              </span>
            </p>
          </div>
          {firm.specialties.length > 0 ? (
            <ul className="flex flex-wrap gap-2 lg:justify-end">
              {firm.specialties.map((name) => (
                <li key={name} className="rounded-md border border-outline-variant/60 bg-surface-container-low px-3 py-1.5 text-sm text-on-surface">{name}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {firm.isOwner ? <FirmDeleteButton firm={firm} /> : null}
          <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row">
          {/* Desactivado no tiene página pública */}
          {firm.deactivated ? null : (
          <Link href={getBufeteDetailPath(firm.ref)} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-outline-variant px-4 text-body-md text-on-surface hover:bg-surface-container">
            {t.viewPublicProfile}
            <MaterialIcon name="open_in_new" className="text-lg" />
            <span className="sr-only">{t.opensInNewTab}</span>
          </Link>
          )}
          <Link href={`${PROFESIONAL_FIRM_HREF}/${firm.id}`} className="flex min-h-11 items-center justify-center rounded-md bg-primary-container px-5 text-body-md font-semibold text-on-primary">
            {firm.isOwner || firm.isFounder ? t.editRecord : t.viewFirm}
          </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
