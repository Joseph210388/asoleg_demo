"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { fichaButtonClass } from "@/features/admin/shared/FichaDialog";
import { formatBarLicense } from "@/features/identity/bar-license";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { useI18n } from "@/i18n/I18nProvider";
import { AccountAvatar } from "@/features/admin/shared/AccountAvatar";

export type FirmMember = {
  id: number;
  nombre: string;
  numColegiado: string | null;
  colegio: string | null;
  email: string | null;
  fotoUrl: string | null;
  verificado: boolean;
  fundador: boolean;
  titular: boolean;
  suspendido: boolean;
};

/** Abogados del despacho, cada uno con acceso a su ficha. */
export function FirmMembersList({ members, onOpen }: { members: FirmMember[]; onOpen: (id: number) => void }) {
  const { dictionary } = useI18n();
  const t = dictionary.admin.ficha;

  if (members.length === 0) return <p className="text-body-md text-on-surface-variant sm:col-span-2">{t.noMembers}</p>;

  return (
    <ul className="flex flex-col divide-y divide-outline-variant/60 sm:col-span-2">
      {members.map((member) => (
        <li key={member.id} className="flex flex-col gap-3 py-4 first:pt-0 md:flex-row md:items-center">
          <AccountAvatar name={member.nombre} photoUrl={member.fotoUrl} className="size-12" />
          <div className="min-w-0 flex-1">
            <p className="text-body-md font-semibold text-on-surface">{member.nombre}</p>
            <p className="break-words text-sm text-on-surface-variant">
              {[
                member.titular ? t.roleOwner : member.fundador ? t.roleFounder : t.roleMember,
                formatBarLicense(member.colegio, member.numColegiado),
                member.email,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <span className={`flex w-fit items-center gap-1 rounded-full px-3 py-1 text-label-caps uppercase ${member.verificado && !member.suspendido ? verifiedToneClass : "bg-surface-container text-on-surface-variant"}`}>
            <MaterialIcon name={member.suspendido ? "lock" : member.verificado ? "verified" : "schedule"} className="text-sm" />
            {member.suspendido ? t.memberSuspended : member.verificado ? t.memberVerified : t.statusUnverified}
          </span>
          <button type="button" onClick={() => onOpen(member.id)} className={`${fichaButtonClass} gap-2 border border-outline-variant text-on-surface hover:bg-surface-container`}>
            {t.openOwner}
            <MaterialIcon name="open_in_new" className="text-lg" />
          </button>
        </li>
      ))}
    </ul>
  );
}
