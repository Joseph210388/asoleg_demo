import type { Metadata } from "next";
import { FaqPageContent } from "@/features/landing/faq/FaqPageContent";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { legalEntity } from "@/features/legal/legal-entity";

export const metadata: Metadata = {
  title: `Preguntas frecuentes | ${legalEntity.brand}`,
  description:
    "Respuestas a las dudas más habituales sobre cómo buscar despachos, tu cuenta y el alta de abogados en ASOLEG.",
};

export default function PreguntasFrecuentesPage() {
  return (
    <PublicSiteShell>
      <FaqPageContent />
    </PublicSiteShell>
  );
}
