"use client";

import { PopupHeader } from "@/components/ui/PopupHeader";
import { useEffect } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Icono a la izquierda del título del popup. */
  icon?: string;
};

/** Modal de confirmación reutilizable. Se descarta con la X, pulsando fuera o con Escape. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  icon,
}: ConfirmDialogProps) {
  useLockBodyScroll(open);
  const { dictionary } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[700] flex items-end justify-center p-4 sm:items-center sm:p-6"
      role="presentation"
      onClick={onCancel}
    >
      <div className="absolute inset-0 bg-on-surface/40" aria-hidden />
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <PopupHeader
          title={title}
          titleId="confirm-dialog-title"
          icon={icon}
          onClose={onCancel}
          closeLabel={dictionary.common.close}
        />
        <div className="p-5 sm:p-6">
          <p id="confirm-dialog-message" className="text-body-md text-on-surface-variant">
            {message}
          </p>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-container px-4 py-2 text-body-md font-medium text-on-primary transition-colors hover:bg-primary-container/90"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
