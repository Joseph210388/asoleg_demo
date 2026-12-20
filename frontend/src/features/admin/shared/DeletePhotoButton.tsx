"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

type DeletePhotoButtonProps = {
  /** Ruta del API que borra la foto */
  path: string;
  /** De quién o de qué es, para la confirmación */
  owner: string;
  onDeleted: () => void;
  className?: string;
};

const plainClass = "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-body-md font-medium transition-colors hover:bg-error-container/30 disabled:opacity-40";

/** Papelera para retirar una foto inadecuada: pide confirmación porque no se puede recuperar. */
export function DeletePhotoButton({ path, owner, onDeleted, className = plainClass }: DeletePhotoButtonProps) {
  const { dictionary } = useI18n();
  const t = dictionary.admin.photos;
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const label = t.deleteOf.replace("{name}", owner);

  const remove = async () => {
    setAsking(false);
    setBusy(true);
    try {
      await adminRequest(path, "DELETE");
      toastService.success(t.deleted);
      onDeleted();
    } catch (caught) {
      toastService.error((caught as Error).message || t.deleteError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setAsking(true)} disabled={busy} aria-label={label} title={label} className={`${className} text-error`}>
        <MaterialIcon name="delete" className="text-xl" />
        {t.delete}
      </button>
      <ConfirmDialog
        open={asking}
        icon="delete"
        title={label}
        message={t.deleteConfirm.replace("{name}", owner)}
        confirmLabel={t.delete}
        onConfirm={() => void remove()}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
