import { Suspense } from "react";
import { ClienteAuthGate } from "@/features/auth/cliente/cliente-auth-gate";
import { ClienteProfilePageContent } from "@/features/cliente/profile/ClienteProfilePageContent";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";

export default function ClientePerfilPage() {
  return (
    <PublicSiteShell>
      <ClienteAuthGate>
        <Suspense
          fallback={
            <p className="px-margin py-12 text-center text-body-md text-on-surface-variant">
              Cargando perfil…
            </p>
          }
        >
          <ClienteProfilePageContent />
        </Suspense>
      </ClienteAuthGate>
    </PublicSiteShell>
  );
}
