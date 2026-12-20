"use client";

import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { CreateFirmDialog } from "@/features/profesional/despacho/CreateFirmDialog";
import { useI18n } from "@/i18n/I18nProvider";

type AddFirmButtonProps = {
  /** El plan admite otro despacho activo */
  allowed: boolean;
  onUpgrade?: () => void;
};

/** Botón para añadir un despacho: abre el formulario de alta. Sin plaza en el plan queda desactivado. */
export function AddFirmButton({ allowed, onUpgrade }: AddFirmButtonProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <button type="button" disabled={!allowed} aria-describedby={allowed ? undefined : "add-firm-hint"} onClick={() => setOpen(true)} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary-container px-5 text-body-md font-semibold text-on-primary disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
        <MaterialIcon name="add" className="text-lg" />
        {t.firmAdd}
      </button>
      {!allowed ? (
        <p id="add-firm-hint" className="text-sm text-on-surface-variant">
          {t.firmLimitReached}{" "}
          {onUpgrade ? (
            <button type="button" onClick={onUpgrade} className="font-semibold text-primary underline">
              {t.upgradeMenu}
            </button>
          ) : null}
        </p>
      ) : null}

      {open ? <CreateFirmDialog onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
