import { ProfesionalAuthGate } from "@/features/auth/profesional/profesional-auth-gate";
import { ProfesionalPanelChrome } from "@/features/profesional/layout/ProfesionalPanelChrome";

/** Todas las páginas del portal del abogado pasan por la sesión y el menú común. */
export default function ProfesionalPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ProfesionalAuthGate>
      <ProfesionalPanelChrome>{children}</ProfesionalPanelChrome>
    </ProfesionalAuthGate>
  );
}
