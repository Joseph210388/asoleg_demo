"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

/** Azul claro: el color de «verificado» en toda la aplicación, distinto del dorado de los planes. */
export const verifiedToneClass = "bg-sky-100 text-sky-800";

/** Etiqueta de despacho o abogado cuya identidad ha comprobado ASOLEG. */
export function VerifiedBadge({ className = "" }: { className?: string }) {
  const { dictionary } = useI18n();

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body-md text-xs font-medium leading-tight tracking-normal ${verifiedToneClass} ${className}`}>
      <MaterialIcon name="verified" filled className="text-sm text-sky-600" />
      {dictionary.common.verified}
    </span>
  );
}
