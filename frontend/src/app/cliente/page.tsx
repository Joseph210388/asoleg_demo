import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";

/** Ruta /cliente: abre el modal de login sobre la web pública. */
export default function ClientePortalPage() {
  return (
    <PublicSiteShell>
      <div className="min-h-[50vh]" aria-hidden />
    </PublicSiteShell>
  );
}
