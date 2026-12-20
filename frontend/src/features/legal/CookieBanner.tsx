"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";

type CookieBannerProps = {
  onAcceptAll: () => void;
  onRejectOptional: () => void;
  onConfigure: () => void;
};

export function CookieBanner({
  onAcceptAll,
  onRejectOptional,
  onConfigure,
}: CookieBannerProps) {
  const { dictionary } = useI18n();
  const t = dictionary.cookieConsent;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-200 border-t border-outline-variant bg-surface-container-lowest px-margin py-4 shadow-[0_-12px_40px_rgba(13,28,50,0.14)] sm:py-5"
      role="dialog"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-description"
    >
      <div className="mx-auto flex w-full max-w-max-width flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
        <div className="min-w-0 flex-1">
          <h2 id="cookie-banner-title" className="text-body-md font-semibold text-on-surface">
            {t.bannerTitle}
          </h2>
          <p
            id="cookie-banner-description"
            className="mt-2 text-body-sm leading-relaxed text-on-surface-variant"
          >
            {t.bannerDescription}{" "}
            <Link href="/cookies" className="font-medium text-primary-container underline-offset-4 hover:underline">
              {t.policyLink}
            </Link>
            .
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end lg:w-auto lg:shrink-0">
          <button
            type="button"
            onClick={onConfigure}
            className="min-h-11 rounded-full border border-outline-variant px-4 py-2.5 text-body-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-low"
          >
            {t.configure}
          </button>
          <button
            type="button"
            onClick={onRejectOptional}
            className="min-h-11 rounded-full border border-outline-variant px-4 py-2.5 text-body-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-low"
          >
            {t.rejectOptional}
          </button>
          <button
            type="button"
            onClick={onAcceptAll}
            className="min-h-11 rounded-full bg-primary-container px-5 py-2.5 text-body-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
          >
            {t.acceptAll}
          </button>
        </div>
      </div>
    </div>
  );
}
