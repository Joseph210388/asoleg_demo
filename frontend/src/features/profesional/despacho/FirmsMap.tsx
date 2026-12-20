"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { PROFESIONAL_FIRM_HREF } from "@/features/profesional/layout/profesional-panel-sections";
import type { ProfesionalFirmCard } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import type { BufeteMapMarker } from "@/models/bufete.model";

const BufeteMarkersMap = dynamic(() => import("@/features/bufetes/BufeteMarkersMap").then((module) => module.BufeteMarkersMap), { ssr: false });

function toMarker(firm: ProfesionalFirmCard): BufeteMapMarker {
  return {
    id: firm.id,
    ref: firm.ref,
    nombre: firm.name,
    ciudad: firm.city,
    provincia: firm.province,
    direccion: firm.address,
    latitud: firm.latitude,
    longitud: firm.longitude,
    verificado: firm.verified,
    modalidad: firm.modality,
    verificadoAt: null,
    logoUrl: null,
    categoriaNombre: null,
    telefono: null,
    emailContacto: null,
  } as BufeteMapMarker;
}

/** Dónde están los despachos del abogado. Cada punto se corresponde con una línea de la lista inferior. */
export function FirmsMap({ firms }: { firms: ProfesionalFirmCard[] }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // Los bloqueados no se sitúan: no se puede entrar en ellos
  const located = useMemo(() => firms.filter((firm) => !firm.locked && !firm.suspended && firm.latitude !== null && firm.longitude !== null), [firms]);
  const markers = useMemo(() => located.map(toMarker), [located]);

  return (
    <section aria-labelledby="firms-map-title" className="flex flex-col gap-3 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 xl:sticky xl:top-0">
      <SectionTitle id="firms-map-title">{t.firmsMapTitle}</SectionTitle>
      {located.length === 0 ? (
        <p className="rounded-lg bg-surface-container px-4 py-8 text-center text-body-md text-on-surface-variant">{t.firmsMapEmpty}</p>
      ) : (
        <div className="relative isolate h-72 overflow-hidden rounded-lg xl:h-96">
          <BufeteMarkersMap markers={markers} selectedId={selectedId} onSelect={setSelectedId} embedded />
        </div>
      )}
      <ul className="flex flex-col gap-1">
        {located.map((firm) => (
          <li key={firm.id}>
            <Link
              href={`${PROFESIONAL_FIRM_HREF}/${firm.id}`}
              onMouseEnter={() => setSelectedId(firm.id)}
              onFocus={() => setSelectedId(firm.id)}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-surface-container ${selectedId === firm.id ? "bg-surface-container" : ""}`}
            >
              <MaterialIcon name="location_on" className="shrink-0 text-xl text-secondary" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-md font-semibold text-on-surface">{firm.name}</span>
                <span className="block truncate text-sm text-on-surface-variant">{[firm.address, firm.city].filter(Boolean).join(", ")}</span>
              </span>
              <MaterialIcon name="chevron_right" className="shrink-0 text-xl text-on-surface-variant" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
