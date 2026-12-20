"use client";

import type { ReactNode } from "react";
import { PopupHeader } from "@/components/ui/PopupHeader";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";

export const fichaButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-body-md font-semibold disabled:opacity-50";
export const fichaInputClass =
  "min-h-11 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md font-normal normal-case tracking-normal text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container";
export const fichaLabelClass = "flex flex-col gap-1.5 text-label-caps uppercase text-on-surface-variant";

/** Dato de la ficha que solo se consulta. */
export function FichaField({ label, value, wide = false }: { label: string; value: ReactNode; wide?: boolean }) {
  return (
    <div className={`${fichaLabelClass} ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      <div className="min-h-11 break-words whitespace-pre-line rounded-lg bg-surface-container px-3 py-2.5 text-body-md font-normal normal-case tracking-normal text-on-surface-variant">
        {value || "—"}
      </div>
    </div>
  );
}

type FichaDialogProps = {
  title: string;
  icon?: string;
  subtitle?: ReactNode;
  badge?: ReactNode;
  /** Ficha ancha y de alto fijo, para que no salte al cambiar de pestaña */
  large?: boolean;
  /** Barra fija bajo la cabecera */
  toolbar?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

/** Marco común de las fichas emergentes del panel. No se cierra al pulsar fuera ni con Escape, para no perder lo escrito. */
export function FichaDialog({ title, icon = "badge", subtitle, badge, large = false, toolbar, onClose, children, footer }: FichaDialogProps) {
  const { dictionary } = useI18n();
  useLockBodyScroll(true);

  return (
    <div className="fixed inset-0 z-600 flex items-end justify-center bg-on-surface/40 sm:items-center sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ficha-title"
        className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-surface-container-lowest shadow-xl sm:rounded-2xl ${large ? "h-[92dvh] max-w-5xl sm:h-[85dvh]" : "max-w-2xl"}`}
      >
        <PopupHeader title={title} titleId="ficha-title" icon={icon} subtitle={subtitle} badge={badge} onClose={onClose} closeLabel={dictionary.common.close} />
        {toolbar}
        <div className="grid min-h-0 flex-1 auto-rows-max grid-cols-1 content-start gap-4 overflow-y-auto p-4 sm:grid-cols-2 sm:p-6">{children}</div>
        {footer ? (
          <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-outline-variant/60 p-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </footer>
        ) : null}
      </section>
    </div>
  );
}
