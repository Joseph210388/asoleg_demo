"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { PopupHeader } from "@/components/ui/PopupHeader";
import {
  hasSeenPortfolioNotice,
  markPortfolioNoticeSeen,
  subscribePortfolioNotice,
} from "@/features/legal/portfolio-notice";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";

/** Aviso de primera visita: explica que ASOLEG es un proyecto de portfolio y no busca copiar a nadie. */
export function PortfolioNoticeDialog() {
  const { dictionary } = useI18n();
  const t = dictionary.portfolioNotice;
  // En el servidor se da por visto (no se pinta nada); en el navegador se lee el estado real
  const alreadySeen = useSyncExternalStore(subscribePortfolioNotice, hasSeenPortfolioNotice, () => true);
  const open = !alreadySeen;
  const acceptRef = useRef<HTMLButtonElement>(null);

  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    acceptRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") markPortfolioNoticeSeen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const [keyMessage, ...details] = t.paragraphs;

  return (
    // Por encima del banner de cookies (z-200) y de los demás popups
    <div
      className="fixed inset-0 z-[800] flex items-end justify-center p-4 sm:items-center sm:p-6"
      role="presentation"
      onClick={markPortfolioNoticeSeen}
    >
      <div className="absolute inset-0 bg-on-surface/40" aria-hidden />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-notice-title"
        aria-describedby="portfolio-notice-body"
        className="relative z-10 flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <PopupHeader
          title={t.title}
          titleId="portfolio-notice-title"
          icon="info"
          onClose={markPortfolioNoticeSeen}
          closeLabel={t.close}
        />
        <div id="portfolio-notice-body" className="space-y-3 overflow-y-auto p-5 pb-3 text-body-md sm:p-6 sm:pb-3">
          {/* El primer párrafo es el mensaje clave; el resto es matiz */}
          <p className="text-on-surface">{keyMessage}</p>
          {details.map((paragraph) => (
            <p key={paragraph} className="text-on-surface-variant">
              {paragraph}
            </p>
          ))}
        </div>
        {/* El botón queda fuera del área con scroll para que se vea siempre, también en pantallas bajas */}
        <div className="flex shrink-0 p-5 pt-2 sm:justify-end sm:px-6 sm:pb-6">
          <button
            ref={acceptRef}
            type="button"
            onClick={markPortfolioNoticeSeen}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-primary-container px-5 py-2 text-body-md font-medium text-on-primary transition-colors hover:bg-primary-container/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container sm:w-auto"
          >
            {t.accept}
          </button>
        </div>
      </section>
    </div>
  );
}
