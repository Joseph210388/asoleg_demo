"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

export function CheckoutBackLink() {
  const { dictionary } = useI18n();

  return (
    <Link href="/profesional/dashboard" className="flex min-h-11 items-center justify-center rounded-lg bg-primary-container px-5 text-body-md font-semibold text-on-primary">
      {dictionary.professional.paymentBack}
    </Link>
  );
}

/** Resultado o motivo por el que no se puede seguir, con vuelta al panel. */
export function CheckoutMessage({ icon, text, children }: { icon: string; text: string; children?: ReactNode }) {
  return (
    <section className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-xl bg-surface-container-lowest p-6 text-center shadow-sm">
      <MaterialIcon name={icon} className="text-5xl text-secondary" />
      <p className="text-body-lg text-on-surface" role="status">{text}</p>
      {children}
      <CheckoutBackLink />
    </section>
  );
}
