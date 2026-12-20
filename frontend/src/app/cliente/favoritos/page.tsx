import { Suspense } from "react";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { FavoritosPageContent } from "@/features/cliente/favoritos/FavoritosPageContent";

export default function ClienteFavoritosPage() {
  return (
    <PublicSiteShell>
      <Suspense
        fallback={
          <p className="px-margin py-12 text-center text-body-md text-on-surface-variant">
            Cargando favoritos…
          </p>
        }
      >
        <FavoritosPageContent />
      </Suspense>
    </PublicSiteShell>
  );
}
