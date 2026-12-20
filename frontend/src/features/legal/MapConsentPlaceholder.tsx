"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useCookieConsent } from "@/features/legal/CookieConsentProvider";
import { useI18n } from "@/i18n/I18nProvider";

type MapConsentPlaceholderProps = {
  compact?: boolean;
  fill?: boolean;
  /** Dentro de la tarjeta de ficha de despacho */
  embedded?: boolean;
};

export function MapConsentPlaceholder({
  compact = false,
  fill = false,
  embedded = false,
}: MapConsentPlaceholderProps) {
  const { dictionary } = useI18n();
  const { openPreferences } = useCookieConsent();
  const t = dictionary.cookieConsent;

  if (embedded) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 py-6 text-center">
        <MaterialIcon name="map" className="text-2xl text-primary-container" />
        <p className="max-w-xs text-body-sm font-semibold text-on-surface">{t.mapBlockedTitle}</p>
        <p className="max-w-xs text-body-sm leading-relaxed text-on-surface-variant">
          {t.mapBlockedDescription}
        </p>
        <button
          type="button"
          onClick={openPreferences}
          className="mt-1 min-h-10 rounded-full bg-primary-container px-4 py-2 text-body-sm font-semibold text-on-primary hover:opacity-90"
        >
          {t.enableMaps}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`flex w-full flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low px-4 text-center ${
        fill ? "min-h-[min(70dvh,32rem)]" : compact ? "min-h-48" : "min-h-[min(50dvh,24rem)]"
      }`}
    >
      <MaterialIcon name="map" className="text-3xl text-primary-container" />
      <p className="max-w-md text-body-md font-semibold text-on-surface">{t.mapBlockedTitle}</p>
      <p className="max-w-md text-body-sm leading-relaxed text-on-surface-variant">
        {t.mapBlockedDescription}
      </p>
      <button
        type="button"
        onClick={openPreferences}
        className="mt-1 min-h-11 rounded-full bg-primary-container px-5 py-2.5 text-body-sm font-semibold text-on-primary hover:opacity-90"
      >
        {t.enableMaps}
      </button>
    </div>
  );
}
