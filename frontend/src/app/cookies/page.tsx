import type { Metadata } from "next";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { LegalPageContent } from "@/features/legal/LegalPageContent";
import { formatLegalText, legalEntity } from "@/features/legal/legal-entity";

export const metadata: Metadata = {
  title: `Política de cookies | ${legalEntity.brand}`,
  description: formatLegalText(
    "Información sobre cookies y tecnologías similares utilizadas en {brand}.",
  ),
};

export default function CookiesPage() {
  return (
    <PublicSiteShell>
      <LegalPageContent document="cookies" />
    </PublicSiteShell>
  );
}
