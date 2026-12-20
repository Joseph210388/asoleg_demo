"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n/I18nProvider";

const LABELS = {
  es: "Versión demo · datos ficticios",
  en: "Demo version · fictitious data",
} as const;

/**
 * Pastilla fija y discreta que recuerda que esto es una demo. Es solo informativa
 * (pointer-events-none) para no tapar ningún botón; en la ficha de un despacho se sube
 * en móvil porque ahí hay una barra de acciones fija abajo.
 */
export function DemoBadge() {
  const { locale } = useI18n();
  const pathname = usePathname();
  const aboveActionBar = pathname.startsWith("/despacho/");

  return (
    <p
      role="status"
      className={`pointer-events-none fixed left-2 z-[150] max-w-[calc(100vw-1rem)] truncate rounded-full border border-outline-variant bg-surface-container-lowest/90 px-3 py-1 text-[11px] font-medium text-on-surface-variant shadow-sm backdrop-blur-sm sm:text-xs lg:bottom-3 ${
        aboveActionBar ? "bottom-24" : "bottom-2"
      }`}
    >
      {LABELS[locale]}
    </p>
  );
}
