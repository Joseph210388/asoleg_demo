import type { Metadata } from "next";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { LegalPageContent } from "@/features/legal/LegalPageContent";
import { formatLegalText, legalEntity } from "@/features/legal/legal-entity";

export const metadata: Metadata = {
  title: `Términos y condiciones | ${legalEntity.brand}`,
  description: formatLegalText(
    "Condiciones de uso de la plataforma {brand} para clientes y profesionales legales.",
  ),
};

export default function TerminosPage() {
  return (
    <PublicSiteShell>
      <LegalPageContent document="terms" />
    </PublicSiteShell>
  );
}
