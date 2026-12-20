"use client";

import type { ReactNode } from "react";
import { PortalAuthGate } from "../shared/PortalAuthGate";

/** Envuelve el área logada del portal cliente (login en /cliente). */
export function ClienteAuthGate({ children }: { children: ReactNode }) {
  return <PortalAuthGate portal="cliente">{children}</PortalAuthGate>;
}
