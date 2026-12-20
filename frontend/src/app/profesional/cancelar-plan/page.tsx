import { CheckoutShell } from "@/features/profesional/plan/CheckoutShell";
import { CancelPlanContent } from "@/features/profesional/plan/CancelPlanContent";

/** Confirmación de baja: a pantalla completa, como el pago. */
export default function ProfesionalCancelarPlanPage() {
  return (
    <CheckoutShell titleKey="cancelBreadcrumbTitle">
      <CancelPlanContent />
    </CheckoutShell>
  );
}
