import type { Locale } from "../config";
import { en } from "./en";
import { es } from "./es";
import type { Dictionary } from "./types";

/**
 * Un archivo por idioma (`es.ts`, `en.ts`, …).
 * Para añadir árabe, chino, etc.: crea `ar.ts`, regístralo aquí y en `config.ts`.
 */
const dictionaries: Record<Locale, Dictionary> = { es, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? es;
}

export type { Dictionary, FooterColumn, FooterLink } from "./types";
