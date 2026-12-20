"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { profesionalPanelService, type ProfesionalFirm } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

/** Salida voluntaria de un despacho ajeno, con confirmación. */
export function LeaveFirmButton({ firm, onLeft }: { firm: ProfesionalFirm; onLeft: () => void }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const [open, setOpen] = useState(false);

  const leave = async () => {
    setOpen(false);
    try {
      await profesionalPanelService.leaveFirm(firm.id);
      onLeft();
    } catch {
      toastService.error(t.genericError);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-md border border-error px-4 text-body-md font-semibold text-error">
        {t.leaveFirm}
      </button>
      <ConfirmDialog
        open={open}
        icon="logout"
        title={t.leaveFirm}
        message={t.leaveBody.replace("{name}", firm.name)}
        confirmLabel={t.leaveFirm}
        onConfirm={() => void leave()}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
