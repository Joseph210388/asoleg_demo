"use client";

import { useEffect } from "react";

let lockCount = 0;

/**
 * Bloquea el scroll de la página de fondo. Actúa sobre <html> porque tiene
 * overflow-x propio y ocultar el overflow de <body> no frena el scroll real.
 */
export function lockBodyScroll(): () => void {
  const root = document.documentElement;
  lockCount += 1;

  // No se reserva el hueco de la barra: el fondo oscuro no lo cubriría y quedaría una franja clara
  if (lockCount === 1) root.classList.add("body-scroll-locked");

  return () => {
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) root.classList.remove("body-scroll-locked");
  };
}

/** Mantiene el fondo quieto mientras `locked` sea true (popups y menús a pantalla completa). */
export function useLockBodyScroll(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    return lockBodyScroll();
  }, [locked]);
}
