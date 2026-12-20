import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

const arrowClass = "absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface-container-lowest/95 text-on-surface shadow-sm hover:bg-surface-container-lowest";

/** Flechas de foto anterior y siguiente sobre una imagen. El contenedor debe ser `relative`. */
export function PhotoArrows({ onStep }: { onStep: (step: -1 | 1) => void }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;

  return (
    <div>
      <button type="button" onClick={() => onStep(-1)} aria-label={t.galleryPrevious} className={`${arrowClass} left-2`}>
        <MaterialIcon name="chevron_left" />
      </button>
      <button type="button" onClick={() => onStep(1)} aria-label={t.galleryNext} className={`${arrowClass} right-2`}>
        <MaterialIcon name="chevron_right" />
      </button>
    </div>
  );
}
