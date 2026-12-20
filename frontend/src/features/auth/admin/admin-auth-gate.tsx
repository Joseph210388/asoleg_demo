"use client";

import type { ReactNode } from "react";
import { PortalAuthGate } from "../shared/PortalAuthGate";

export function AdminAuthGate({ children }: { children: ReactNode }) {
  return <PortalAuthGate portal="admin">{children}</PortalAuthGate>;
}
