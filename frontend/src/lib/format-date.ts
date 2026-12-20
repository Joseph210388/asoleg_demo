import type { Locale } from "@/i18n/config";

/** Fecha larga ("13 de enero de 2027") para avisos donde el día importa. */
export function formatDate(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
