import type { ReactNode } from "react";

type SectionTitleProps = {
  children: ReactNode;
  /** Necesario cuando una sección se nombra con `aria-labelledby`. */
  id?: string;
};

/** Subtítulo de sección: un único tamaño en toda la web para que la jerarquía sea siempre la misma. */
export function SectionTitle({ children, id }: SectionTitleProps) {
  return (
    <h2 id={id} className="font-headline-sm text-headline-sm font-semibold text-primary">
      {children}
    </h2>
  );
}
