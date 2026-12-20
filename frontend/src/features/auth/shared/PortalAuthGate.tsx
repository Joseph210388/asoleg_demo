"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getAdminToken } from "../admin/admin-session";
import { getClienteToken } from "../cliente/cliente-session";
import type { AuthPortalId } from "./portals";
import { AUTH_PORTAL_LOGIN_PATHS } from "./portals";
import { getProfesionalToken } from "../profesional/profesional-session";
import { useI18n } from "@/i18n/I18nProvider";

type PortalAuthGateProps = {
  portal: AuthPortalId;
  children: React.ReactNode;
};

const getTokenByPortal: Record<AuthPortalId, () => string | null> = {
  admin: getAdminToken,
  cliente: getClienteToken,
  profesional: getProfesionalToken,
};

/**
 * Protege rutas de un portal: sin JWT válido redirige a su pantalla de login.
 */
export function PortalAuthGate({ portal, children }: PortalAuthGateProps) {
  const router = useRouter();
  const { dictionary } = useI18n();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const loginHref = AUTH_PORTAL_LOGIN_PATHS[portal];
    const token = getTokenByPortal[portal]();
    if (!token) {
      router.replace(loginHref);
      return;
    }
    setAllowed(true);
  }, [portal, router]);

  if (!allowed) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-margin py-12">
        <p className="text-body-md text-on-surface-variant">{dictionary.auth.checkingSession}</p>
      </div>
    );
  }

  return <>{children}</>;
}
