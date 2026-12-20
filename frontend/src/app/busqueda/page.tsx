import { Suspense } from "react";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { BusquedaPageContent } from "@/features/search/page/BusquedaPageContent";

export default function BusquedaPage() {
  return (
    <PublicSiteShell>
      <Suspense
        fallback={
          <p className="px-margin py-12 text-center text-body-md text-on-surface-variant">
            Cargando resultados…
          </p>
        }
      >
        <BusquedaPageContent />
      </Suspense>
    </PublicSiteShell>
  );
}
