import type { ReactNode } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { AccountAvatar } from "@/features/admin/shared/AccountAvatar";

type LawyerCardProps = {
  label?: string;
  name: string;
  photoUrl: string | null;
  barNumber: string | null;
  email: string | null;
  action?: ReactNode;
};

/** Resumen de un abogado al principio de una ficha, con su acceso directo. */
export function LawyerCard({ label, name, photoUrl, barNumber, email, action }: LawyerCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-outline-variant/60 bg-surface-container-low p-4 sm:col-span-2 sm:flex-row sm:items-center">
      <AccountAvatar name={name} photoUrl={photoUrl} className="size-14 text-headline-sm" />
      <div className="min-w-0 flex-1">
        {label ? <p className="text-label-caps uppercase text-on-surface-variant">{label}</p> : null}
        <p className="font-display-lg text-headline-sm text-on-surface">{name}</p>
        {barNumber ? (
          <p className="flex items-center gap-2 text-sm text-on-surface-variant">
            <MaterialIcon name="workspace_premium" className="text-base" />
            {barNumber}
          </p>
        ) : null}
        {email ? (
          <p className="flex items-center gap-2 break-all text-sm text-on-surface-variant">
            <MaterialIcon name="mail" className="shrink-0 text-base" />
            {email}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
