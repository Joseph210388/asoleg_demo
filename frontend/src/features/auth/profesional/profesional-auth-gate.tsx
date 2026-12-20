"use client";

import type { ReactNode } from "react";
import { PortalAuthGate } from "../shared/PortalAuthGate";

/** Envuelve el área logada del portal abogado/profesional (login en /profesional). */
export function ProfesionalAuthGate({ children }: { children: ReactNode }) {
  return <PortalAuthGate portal="profesional">{children}</PortalAuthGate>;
}
