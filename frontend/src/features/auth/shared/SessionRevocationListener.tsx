"use client";

import { installSessionRevocationListener } from "./session-revocation";

// Se instala al cargar el módulo y no en un efecto: los efectos de las pantallas (que ya piden
// datos) se ejecutan antes que los de este componente
installSessionRevocationListener();

export function SessionRevocationListener() {
  return null;
}
