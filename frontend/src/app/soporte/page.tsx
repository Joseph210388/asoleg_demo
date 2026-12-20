import type { Metadata } from "next";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { SupportPageContent } from "@/features/landing/support/SupportPageContent";
import { legalEntity } from "@/features/legal/legal-entity";

export const metadata: Metadata = {
  title: `Soporte | ${legalEntity.brand}`,
  description:
    "Contacta con el equipo de ASOLEG para ayuda con tu cuenta, búsqueda de despachos o alta profesional.",
};

export default function SoportePage() {
  return (
    <PublicSiteShell>
      <SupportPageContent />
    </PublicSiteShell>
  );
}
