"use client";

import { FirmCard } from "@/features/profesional/despacho/FirmCard";
import { FirmContactFields, type FirmContactFieldsProps } from "@/features/profesional/despacho/FirmContactFields";
import { useI18n } from "@/i18n/I18nProvider";

/** Tarjeta de la ficha con los datos de contacto y el punto en el mapa. */
export function FirmContactCard(props: FirmContactFieldsProps) {
  const { dictionary } = useI18n();

  return (
    <FirmCard title={dictionary.professional.contactTitle}>
      <div className="border-t border-outline-variant/60 pt-4">
        <FirmContactFields {...props} />
      </div>
    </FirmCard>
  );
}
