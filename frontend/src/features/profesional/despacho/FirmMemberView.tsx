"use client";

import Link from "next/link";
import { getBufeteDetailPath } from "@/features/bufetes/bufete-routes";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FirmCard } from "@/features/profesional/despacho/FirmCard";
import { FirmGallery } from "@/features/profesional/despacho/FirmGallery";
import { FirmLogoImage } from "@/features/profesional/despacho/FirmLogoImage";
import { FirmPendingChats } from "@/features/profesional/despacho/FirmPendingChats";
import { FirmTeamCard } from "@/features/profesional/despacho/FirmTeamCard";
import type { ProfesionalFirmDetail } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

const actionClass = "flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-body-md font-semibold outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

const linkClass = "break-words text-primary underline-offset-4 hover:underline";

type FirmMemberViewProps = {
  firm: ProfesionalFirmDetail;
  onChange: (firm: ProfesionalFirmDetail) => void;
  onLeft: () => void;
};

/**
 * Ficha del despacho para quien trabaja en él sin gestionarlo. Es de lectura: los datos van
 * como texto, porque un formulario bloqueado sugiere que algo se podría editar.
 */
export function FirmMemberView({ firm, onChange, onLeft }: FirmMemberViewProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const modality = { presencial: t.modalityPresencial, online: t.modalityOnline, ambas: t.modalityAmbas }[firm.modality];
  const address = [firm.street, firm.streetNumber, firm.floorDoor, firm.postalCode, firm.city, firm.province].filter(Boolean).join(", ") || firm.address;
  const webHref = firm.webUrl && (/^https?:\/\//i.test(firm.webUrl) ? firm.webUrl : `https://${firm.webUrl}`);

  // Solo se listan los datos que el despacho ha rellenado
  const contact = [
    { icon: "location_on", value: address, href: null },
    { icon: "call", value: firm.phone, href: firm.phone && `tel:${firm.phone}` },
    { icon: "mail", value: firm.contactEmail, href: firm.contactEmail && `mailto:${firm.contactEmail}` },
    { icon: "language", value: firm.webUrl, href: webHref },
  ].filter((row) => row.value);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-6">
      <header className="flex flex-col gap-5 rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span aria-hidden className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary-container font-display-lg text-headline-sm text-on-primary">
            <FirmLogoImage firm={firm} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-label-caps uppercase text-on-surface-variant">{t.roleGuest}</p>
            <h2 className="font-display-lg text-headline-md text-balance text-on-surface">{firm.name}</h2>
            <p className="text-body-md text-on-surface-variant">{[firm.city, modality].filter(Boolean).join(" · ")}</p>
          </div>
        </div>

        {firm.description ? <p className="max-w-prose text-body-md text-pretty text-on-surface">{firm.description}</p> : null}

        {firm.categories.length > 0 ? (
          <ul aria-label={t.specialtiesTitle} className="flex flex-wrap gap-2">
            {firm.categories.map((name) => (
              <li key={name} className="rounded-md bg-surface-container px-3 py-1.5 text-sm text-on-surface">{name}</li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex flex-col gap-2 border-t border-outline-variant/60 pt-5">
          <Link href="/profesional/mensajes" className={`${actionClass} bg-primary-container text-on-primary`}>
            <MaterialIcon name="chat" className="text-xl" />
            {t.navMessages}
          </Link>
          {/* Desactivado no tiene página pública */}
          {firm.deactivated ? null : (
            <Link href={getBufeteDetailPath(firm.ref)} target="_blank" rel="noopener noreferrer" className={`${actionClass} border border-outline-variant text-on-surface hover:bg-surface-container`}>
              {t.viewPublicProfile}
              <MaterialIcon name="open_in_new" className="text-lg" />
              <span className="sr-only">{t.opensInNewTab}</span>
            </Link>
          )}
        </div>
      </header>
      <FirmPendingChats firmId={firm.id} />
      </div>

      <div className="flex min-w-0 flex-col gap-6">
          {firm.photos.length > 0 ? (
            <section className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm sm:p-6">
              <FirmGallery firm={firm} onChange={onChange} />
            </section>
          ) : null}

          {contact.length > 0 ? (
            <FirmCard title={t.contactTitle}>
              <ul className="flex flex-col border-t border-outline-variant/60 pt-2">
                {contact.map((row) => (
                  <li key={row.icon} className="flex min-h-11 items-center gap-3 text-body-md text-on-surface">
                    <MaterialIcon name={row.icon} className="shrink-0 text-xl text-on-surface-variant" />
                    {row.href ? (
                      <a href={row.href} target={row.icon === "language" ? "_blank" : undefined} rel="noopener noreferrer" className={`flex min-h-11 min-w-0 items-center ${linkClass}`}>
                        <span className="min-w-0 break-all">{row.value}</span>
                      </a>
                    ) : (
                      <span className="min-w-0 py-2">{row.value}</span>
                    )}
                  </li>
                ))}
              </ul>
            </FirmCard>
          ) : null}
      </div>
      </div>

      <FirmTeamCard firm={firm} onChange={onChange} onLeft={onLeft} />
    </div>
  );
}
