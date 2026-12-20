import { Suspense } from "react";
import { ProfesionalActivatePasswordScreen } from "@/features/profesional/ProfesionalActivatePasswordScreen";

export default function ProfesionalActivarPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-surface text-body-md text-on-surface-variant">
          …
        </div>
      }
    >
      <ProfesionalActivatePasswordScreen />
    </Suspense>
  );
}
