"use client";

import { useId, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { resolveApiMediaUrl } from "@/features/media/media-url";
import { useI18n } from "@/i18n/I18nProvider";
import { getInitials } from "@/lib/get-initials";
import type { BufetePublicLawyer } from "@/models/bufete.model";

// Cuántos se ven sin desplegar. En móvil van en una sola columna, así que caben menos
const COLLAPSED_COUNT = 4;
const COLLAPSED_COUNT_MOBILE = 3;

function collapsedItemClass(index: number): string {
  if (index >= COLLAPSED_COUNT) return "hidden";
  return index >= COLLAPSED_COUNT_MOBILE ? "hidden sm:flex" : "flex";
}

/** Abogados que trabajan en el despacho, con su colegiación y especialidades. */
export function FirmLawyersSection({ lawyers }: { lawyers: BufetePublicLawyer[] }) {
  const { dictionary } = useI18n();
  const t = dictionary.bufeteDetail;
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const count = lawyers.length;

  return (
    <section className="mt-8 border-t border-outline-variant/50 pt-8">
      <SectionTitle>{count > COLLAPSED_COUNT_MOBILE ? `${t.lawyersTitle} (${count})` : t.lawyersTitle}</SectionTitle>
      <ul id={listId} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {lawyers.map((lawyer, index) => {
          const photo = resolveApiMediaUrl(lawyer.fotoUrl);
          return (
            <li key={lawyer.id} className={`${expanded ? "flex" : collapsedItemClass(index)} min-w-0 items-center gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-3`}>
              <span aria-hidden className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-container font-display-lg text-on-primary">
                {/* eslint-disable-next-line @next/next/no-img-element -- imagen subida por el usuario, servida por el API */}
                {photo ? <img src={photo} alt="" className="size-full object-cover" /> : getInitials(lawyer.nombre)}
              </span>
              <div className="min-w-0 text-sm text-on-surface-variant">
                <p className="text-body-md font-semibold text-on-surface">{lawyer.nombre}</p>
                {lawyer.colegio && lawyer.numColegiado ? (
                  <div>
                    <p>{`${lawyer.colegio} · ${t.barNumber} ${lawyer.numColegiado}`}</p>
                    {/* La API solo publica abogados verificados, así que el sello vale para todos */}
                    <p className="flex items-center gap-1 text-xs font-medium text-emerald-800">
                      <MaterialIcon name="verified" className="text-base" />
                      {t.barNumberVerified}
                    </p>
                  </div>
                ) : null}
                {lawyer.especialidades.length > 0 ? <p>{lawyer.especialidades.join(", ")}</p> : null}
              </div>
            </li>
          );
        })}
      </ul>
      {count > COLLAPSED_COUNT_MOBILE ? (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls={listId}
          className={`mx-auto mt-3 flex min-h-11 items-center gap-1 rounded-full px-5 text-body-md font-semibold text-primary transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary ${count > COLLAPSED_COUNT ? "" : "sm:hidden"}`}
        >
          {expanded ? t.lawyersShowLess : t.lawyersShowAll.replace("{count}", String(count))}
          <MaterialIcon name={expanded ? "expand_less" : "expand_more"} className="text-xl" />
        </button>
      ) : null}
    </section>
  );
}
