"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useFirmAction } from "@/features/profesional/despacho/use-firm-action";
import { profesionalPanelService, type ProfesionalFirm } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

type FirmDeleteButtonProps = { firm: ProfesionalFirm; onDeleted?: () => void };

/** Elimina el despacho, siempre con confirmación. Solo para su titular. */
export function FirmDeleteButton({ firm, onDeleted }: FirmDeleteButtonProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { busy, run } = useFirmAction();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="flex">
      <button type="button" disabled={busy} onClick={() => setConfirming(true)} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-outline-variant px-4 text-body-md text-error hover:bg-surface-container disabled:opacity-60">
        <MaterialIcon name="delete" className="text-lg" />
        {t.firmDelete}
      </button>
      <ConfirmDialog
        open={confirming}
        icon="delete"
        title={t.firmDelete}
        message={t.firmDeleteMessage.replace("{name}", firm.name)}
        confirmLabel={t.firmDeleteConfirm}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          void run(() => profesionalPanelService.deleteDespacho(firm.id), t.firmDeleted, onDeleted);
        }}
      />
    </div>
  );
}
