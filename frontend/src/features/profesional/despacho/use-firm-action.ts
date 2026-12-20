import { useState } from "react";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { ProfesionalApiError } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

/** Acciones sobre el estado de un despacho: ocupado, avisos y relectura de la lista y del contador del plan. */
export function useFirmAction() {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { refresh } = useProfesionalResumen();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>, done: string, after?: () => void) => {
    setBusy(true);
    try {
      await action();
      toastService.success(done);
      after?.();
      await refresh();
    } catch (reason) {
      const full = reason instanceof ProfesionalApiError && reason.status === 409;
      toastService.error(full ? t.firmLimitReached : t.genericError);
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
}
