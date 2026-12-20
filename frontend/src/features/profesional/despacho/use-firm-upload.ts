import { useState } from "react";
import type { ProfesionalFirmDetail } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

export const ACCEPTED_IMAGES = "image/jpeg,image/png,image/webp";

/** Estado común de las subidas del despacho (logo y galería): ocupado, aviso de error y ficha actualizada. */
export function useFirmUpload(onChange: (firm: ProfesionalFirmDetail) => void) {
  const { dictionary } = useI18n();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<ProfesionalFirmDetail>) => {
    setBusy(true);
    try {
      onChange(await action());
    } catch {
      toastService.error(dictionary.professional.uploadError);
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
}
