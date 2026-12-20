import type { ReactNode } from "react";
import { toast } from "sonner";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export type ToastType = "success" | "warning" | "info" | "error";

export type ToastOptions = {
  description?: string;
  duration?: number;
  icon?: ReactNode;
  /** Dos avisos con el mismo id son uno solo */
  id?: string;
  action?: { label: string; onClick: () => void };
};

const TOAST_BASE_CLASS =
  "asoleg-toast group !rounded-xl !border !shadow-lg !font-body-md";

const TYPE_CLASS: Record<ToastType, string> = {
  success: "asoleg-toast--success",
  warning: "asoleg-toast--warning",
  info: "asoleg-toast--info",
  error: "asoleg-toast--error",
};

const DEFAULT_ICON: Record<ToastType, ReactNode> = {
  success: <MaterialIcon name="check_circle" className="asoleg-toast__icon text-xl" />,
  warning: <MaterialIcon name="warning" className="asoleg-toast__icon text-xl" />,
  info: <MaterialIcon name="info" className="asoleg-toast__icon text-xl" />,
  error: <MaterialIcon name="error" className="asoleg-toast__icon text-xl" />,
};

function buildToastOptions(type: ToastType, options?: ToastOptions) {
  return {
    id: options?.id,
    action: options?.action,
    description: options?.description,
    duration: options?.duration ?? 3500,
    icon: options?.icon ?? DEFAULT_ICON[type],
    classNames: {
      toast: `${TOAST_BASE_CLASS} ${TYPE_CLASS[type]}`,
      title: "!font-body-md !font-medium",
      description: "!text-body-sm !opacity-90",
      closeButton: "asoleg-toast__close",
    },
  };
}

function show(type: ToastType, message: string, options?: ToastOptions) {
  const config = buildToastOptions(type, options);

  switch (type) {
    case "success":
      return toast.success(message, config);
    case "warning":
      return toast.warning(message, config);
    case "info":
      return toast.info(message, config);
    case "error":
      return toast.error(message, config);
  }
}

/**
 * Servicio centralizado de notificaciones (Sonner).
 * - success: la acción se completó correctamente
 * - warning: aviso de que algo requiere atención
 * - error: la acción falló y no se pudo completar
 */
export const toastService = {
  success: (message: string, options?: ToastOptions) => show("success", message, options),
  warning: (message: string, options?: ToastOptions) => show("warning", message, options),
  info: (message: string, options?: ToastOptions) => show("info", message, options),
  error: (message: string, options?: ToastOptions) => show("error", message, options),
};
