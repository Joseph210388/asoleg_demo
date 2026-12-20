"use client";

import Link from "next/link";
import { getBufeteDetailPath } from "@/features/bufetes/bufete-routes";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { fichaButtonClass } from "@/features/admin/shared/FichaDialog";
import { AdminFirmLogo } from "@/features/admin/shared/AdminFirmLogo";
import { firmStatus } from "@/features/admin/shared/firm-status";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { useI18n } from "@/i18n/I18nProvider";

export type LawyerOffice = {
  id: number;
  ref: string;
  nombre: string;
  logoUrl: string | null;
  direccion: string | null;
  ciudad: string | null;
  provincia: string | null;
  telefono: string | null;
  emailContacto: string | null;
  verificado: boolean;
  bloqueado: boolean;
  desactivado: boolean;
  titular: boolean;
  fundador: boolean;
  suspendido: boolean;
};

/** Despachos del abogado, propios o ajenos. Solo consulta: se editan desde Bufetes. */
export function LawyerOfficeList({ offices }: { offices: LawyerOffice[] }) {
  const { dictionary } = useI18n();
  const t = dictionary.admin.ficha;

  if (offices.length === 0) return <p className="text-body-md text-on-surface-variant sm:col-span-2">{t.noOffice}</p>;

  return (
    <ul className="flex flex-col divide-y divide-outline-variant/60 sm:col-span-2">
      {offices.map((office) => {
        const status = firmStatus(t, office.verificado, office.bloqueado, office.desactivado);
        const role = office.titular ? t.roleOwner : office.fundador ? t.roleFounder : t.roleMember;
        const details = [
          { icon: "location_on", text: [office.direccion, office.ciudad, office.provincia].filter(Boolean).join(", ") },
          { icon: "call", text: office.telefono },
          { icon: "mail", text: office.emailContacto },
        ].filter((detail) => detail.text);
        return (
          <li key={office.id} className="flex flex-col gap-3 py-4 first:pt-0 md:flex-row md:items-center">
            <AdminFirmLogo name={office.nombre} logoUrl={office.logoUrl} className="size-14" />
            <div className="min-w-0 flex-1">
              <p className="text-body-md font-semibold text-on-surface">{office.nombre}</p>
              <p className="text-sm text-on-surface-variant">{office.suspendido ? `${role} · ${t.memberSuspended}` : role}</p>
              {details.map((detail) => (
                <p key={detail.icon} className="flex items-start gap-2 break-words text-sm text-on-surface-variant">
                  <MaterialIcon name={detail.icon} className="shrink-0 text-base" />
                  <span className="min-w-0 break-words">{detail.text}</span>
                </p>
              ))}
            </div>
            <span className={`flex w-fit items-center gap-1 rounded-full px-3 py-1 text-label-caps uppercase ${status.published ? verifiedToneClass : "bg-surface-container text-on-surface-variant"}`}>
              <MaterialIcon name={status.icon} className="text-sm" />
              {status.label}
            </span>
            {/* Un despacho bloqueado o desactivado no tiene página pública que enseñar */}
            {office.bloqueado || office.desactivado ? null : (
              <Link href={getBufeteDetailPath(office.ref)} target="_blank" className={`${fichaButtonClass} gap-2 border border-secondary/60 text-secondary hover:bg-secondary-container`}>
                {t.viewPublicOffice}
                <MaterialIcon name="open_in_new" className="text-lg" />
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
