"use client";

import { PopupHeader } from "@/components/ui/PopupHeader";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CookieConsentCategories } from "@/features/legal/cookie-consent";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";

type CookiePreferencesPanelProps = {
  open: boolean;
  onClose: () => void;
  initial: CookieConsentCategories;
  onSave: (categories: CookieConsentCategories) => void;
};

export function CookiePreferencesPanel({
  open,
  onClose,
  initial,
  onSave,
}: CookiePreferencesPanelProps) {
  const { dictionary } = useI18n();
  const t = dictionary.cookieConsent;
  const [functional, setFunctional] = useState(initial.functional);
  const [thirdParty, setThirdParty] = useState(initial.thirdParty);

  useEffect(() => {
    if (!open) return;
    setFunctional(initial.functional);
    setThirdParty(initial.thirdParty);
  }, [initial.functional, initial.thirdParty, open]);

  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, open]);

  if (!open) return null;

  const handleSave = () => {
    onSave({ necessary: true, functional, thirdParty });
  };

  return (
    <div className="fixed inset-0 z-210 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        aria-label={t.closePanel}
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-preferences-title"
        className="relative z-10 flex max-h-[min(92dvh,40rem)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-surface-container-lowest shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        <PopupHeader
          title={t.panelTitle}
          titleId="cookie-preferences-title"
          onClose={onClose}
          closeLabel={t.closePanel}
        />

        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          <p className="text-body-sm leading-relaxed text-on-surface-variant">
            {t.panelIntro}{" "}
            <Link href="/cookies" className="font-medium text-primary-container underline-offset-4 hover:underline">
              {t.policyLink}
            </Link>
            .
          </p>

          <div className="mt-5 flex flex-col gap-4">
            <label className="flex gap-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low px-4 py-3">
              <input type="checkbox" checked disabled className="mt-1 h-4 w-4 shrink-0 accent-primary-container" />
              <span className="min-w-0">
                <span className="block text-body-md font-semibold text-on-surface">{t.necessaryTitle}</span>
                <span className="mt-1 block text-body-sm text-on-surface-variant">{t.necessaryDescription}</span>
              </span>
            </label>

            <label className="flex gap-3 rounded-2xl border border-outline-variant px-4 py-3">
              <input
                type="checkbox"
                checked={functional}
                onChange={(event) => setFunctional(event.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-primary-container"
              />
              <span className="min-w-0">
                <span className="block text-body-md font-semibold text-on-surface">{t.functionalTitle}</span>
                <span className="mt-1 block text-body-sm text-on-surface-variant">{t.functionalDescription}</span>
              </span>
            </label>

            <label className="flex gap-3 rounded-2xl border border-outline-variant px-4 py-3">
              <input
                type="checkbox"
                checked={thirdParty}
                onChange={(event) => setThirdParty(event.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-primary-container"
              />
              <span className="min-w-0">
                <span className="block text-body-md font-semibold text-on-surface">{t.thirdPartyTitle}</span>
                <span className="mt-1 block text-body-sm text-on-surface-variant">{t.thirdPartyDescription}</span>
              </span>
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-outline-variant/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-full border border-outline-variant px-5 py-2.5 text-body-sm font-semibold text-on-surface hover:bg-surface-container-low"
          >
            {t.closePanel}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-11 rounded-full bg-primary-container px-5 py-2.5 text-body-sm font-semibold text-on-primary hover:opacity-90"
          >
            {t.savePreferences}
          </button>
        </div>
      </div>
    </div>
  );
}
