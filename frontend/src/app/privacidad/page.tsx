import type { Metadata } from "next";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { LegalPageContent } from "@/features/legal/LegalPageContent";
import { formatLegalText, legalEntity } from "@/features/legal/legal-entity";

export const metadata: Metadata = {
  title: `Política de privacidad | ${legalEntity.brand}`,
  description: formatLegalText(
    "Cómo {brand} trata tus datos personales al usar la plataforma de búsqueda y contacto con despachos legales.",
  ),
};

export default function PrivacidadPage() {
  return (
    <PublicSiteShell>
      <LegalPageContent document="privacy" />
    </PublicSiteShell>
  );
}
