"use client";

import { PopupHeader } from "@/components/ui/PopupHeader";
import { useEffect } from "react";
import { ClienteProfilePageContent } from "@/features/cliente/profile/ClienteProfilePageContent";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";

type ClientePerfilDialogProps = {
  open: boolean;
  onClose: () => void;
};

/** Perfil del cliente en ventana emergente: se abre desde el menú de cuenta sin salir de la página */
export function ClientePerfilDialog({ open, onClose }: ClientePerfilDialogProps) {
  const { dictionary } = useI18n();
  const { profile: t } = dictionary;

  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-on-surface/40" aria-hidden />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cliente-perfil-dialog-title"
        onClick={(event) => event.stopPropagation()}
        className="relative z-10 flex h-[min(92vh,38rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-outline-variant/80 bg-surface-container-lowest shadow-[0_20px_56px_rgba(13,28,50,0.16)]"
      >
        <PopupHeader
          title={t.title}
          titleId="cliente-perfil-dialog-title"
          onClose={onClose}
          closeLabel={dictionary.common.close}
        />

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-3 sm:px-5 sm:py-4">
          <ClienteProfilePageContent embedded onAccountDeleted={onClose} />
        </div>
      </section>
    </div>
  );
}
