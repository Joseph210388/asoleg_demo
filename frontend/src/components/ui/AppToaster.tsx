"use client";

import { Toaster } from "sonner";

/** Contenedor global de notificaciones (Sonner). Estilos por tipo en `toast.service` + globals.css */
export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      expand={false}
      richColors={false}
      closeButton
      duration={3500}
      offset="1rem"
    />
  );
}
