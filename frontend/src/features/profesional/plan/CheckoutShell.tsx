"use client";

import { Suspense, type ReactNode } from "react";
import { ProfesionalAuthGate } from "@/features/auth/profesional/profesional-auth-gate";
import { ProfesionalResumenProvider } from "@/features/profesional/layout/ProfesionalResumenContext";
import { CheckoutHeader } from "@/features/profesional/plan/CheckoutHeader";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Marco a pantalla completa (sin menú lateral) para las decisiones de pago: contratar y dar de baja.
 */
export function CheckoutShell({ titleKey, children }: { titleKey: string; children: ReactNode }) {
  const { dictionary } = useI18n();

  return (
    <ProfesionalAuthGate>
      <ProfesionalResumenProvider>
        <div className="flex min-h-dvh w-full flex-col bg-surface">
          <CheckoutHeader title={dictionary.professional[titleKey]} />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:py-10">
            {/* Suspense: el contenido puede leer la URL */}
            <Suspense>{children}</Suspense>
          </main>
        </div>
      </ProfesionalResumenProvider>
    </ProfesionalAuthGate>
  );
}
