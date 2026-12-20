import type { Locale } from "@/i18n/config";
import type { DateRange, Grouping } from "./period";

function format(day: string, locale: Locale, options: Intl.DateTimeFormatOptions) {
  // La fecha no lleva hora: se formatea en UTC para que ninguna zona horaria la mueva de día
  return new Date(`${day}T00:00:00Z`).toLocaleDateString(locale === "en" ? "en-GB" : "es-ES", { ...options, timeZone: "UTC" });
}

/** "1 dic 2026 – 16 dic 2026", o una sola fecha si el rango es de un día. */
export function formatRange({ desde, hasta }: DateRange, locale: Locale): string {
  const options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
  const start = format(desde, locale, options);
  return desde === hasta ? start : `${start} – ${format(hasta, locale, options)}`;
}

/** Rótulo de un punto en el eje: corto, porque en móvil hay muy poco sitio. */
export function formatTick(day: string, grouping: Grouping, locale: Locale): string {
  return format(day, locale, grouping === "month" ? { month: "short", year: "2-digit" } : { day: "numeric", month: "numeric" });
}
