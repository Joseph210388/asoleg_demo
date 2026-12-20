import { Suspense } from "react";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { BufeteDetailPageContent } from "@/features/despacho/BufeteDetailPageContent";

type DespachoDetailPageProps = {
  params: Promise<{ ref: string }>;
};

export default async function DespachoDetailPage({ params }: DespachoDetailPageProps) {
  const { ref } = await params;

  return (
    <PublicSiteShell>
      <Suspense
        fallback={
          <p className="px-margin py-12 text-center text-body-md text-on-surface-variant">
            Cargando ficha del despacho…
          </p>
        }
      >
        <BufeteDetailPageContent bufeteRef={ref} />
      </Suspense>
    </PublicSiteShell>
  );
}
