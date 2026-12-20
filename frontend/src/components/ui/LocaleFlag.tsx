import Image from "next/image";
import { useMemo } from "react";
import type { Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";

// Las banderas van como SVG locales: los emojis de bandera se ven como "ES"/"GB" en Windows
const LOCALE_FLAG_SRC: Record<Locale, string> = {
  es: "/flags/es.svg",
  en: "/flags/gb.svg",
};

/** Bandera circular de tamaño fijo: object-cover recorta el SVG al centro para que todas tengan el mismo ancho. */
export function LocaleFlag({ locale }: { locale: Locale }) {
  return <Image src={LOCALE_FLAG_SRC[locale]} alt="" width={20} height={20} className="h-5 w-5 shrink-0 rounded-full object-cover" />;
}

/** Idiomas que se ofrecen, con su nombre en el idioma actual: la misma lista para todos los selectores. */
export function useLocaleOptions(): { value: Locale; label: string }[] {
  const { common } = useI18n().dictionary;
  // Estable entre pintados: hay selectores que reinician su opción activa cuando cambia la lista
  return useMemo(
    () => [
      { value: "es", label: common.spanish },
      { value: "en", label: common.english },
    ],
    [common],
  );
}
