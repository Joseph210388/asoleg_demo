import { CheckoutShell } from "@/features/profesional/plan/CheckoutShell";
import { ProfesionalPagoContent } from "@/features/profesional/plan/ProfesionalPagoContent";

/** Fuera del grupo (panel) a propósito: el pago va a pantalla completa, sin menú lateral. */
export default function ProfesionalPagoPage() {
  return (
    <CheckoutShell titleKey="paymentBreadcrumbTitle">
      <ProfesionalPagoContent />
    </CheckoutShell>
  );
}
