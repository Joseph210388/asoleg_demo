"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  profesionalPanelService,
  type ProfesionalResumen,
} from "@/features/profesional/services/profesional-panel.service";

type ProfesionalResumenValue = {
  resumen: ProfesionalResumen | null;
  failed: boolean;
  refresh: () => Promise<void>;
};

const ProfesionalResumenContext = createContext<ProfesionalResumenValue | null>(null);

/**
 * Resumen del abogado compartido por el menú y las páginas, para pedirlo una sola vez.
 * Se vuelve a pedir al cambiar de página: así una aprobación del admin se nota sin recargar.
 */
export function ProfesionalResumenProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [resumen, setResumen] = useState<ProfesionalResumen | null>(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(
    () =>
      profesionalPanelService
        .getResumen()
        .then((data) => {
          setResumen(data);
          setFailed(false);
        })
        .catch(() => setFailed(true)),
    [],
  );

  useEffect(() => {
    void refresh();
  }, [pathname, refresh]);

  const value = useMemo(() => ({ resumen, failed, refresh }), [resumen, failed, refresh]);

  return <ProfesionalResumenContext.Provider value={value}>{children}</ProfesionalResumenContext.Provider>;
}

export function useProfesionalResumen(): ProfesionalResumenValue {
  const value = useContext(ProfesionalResumenContext);
  if (!value) throw new Error("useProfesionalResumen necesita ProfesionalResumenProvider");
  return value;
}
