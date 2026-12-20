import type { ReactNode } from "react";
import { SectionTitle } from "@/components/ui/SectionTitle";

type FirmCardProps = { title: string; intro?: string; aside?: ReactNode; children: ReactNode };

/** Bloque de la ficha del despacho: título, explicación y contenido. */
export function FirmCard({ title, intro, aside, children }: FirmCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <SectionTitle>{title}</SectionTitle>
          {intro ? <p className="mt-1 text-body-md text-on-surface-variant">{intro}</p> : null}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
