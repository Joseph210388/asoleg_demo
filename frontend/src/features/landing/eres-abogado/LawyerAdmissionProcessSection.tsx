"use client";

import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { StaggerReveal, StaggerRevealItem } from "@/components/motion/StaggerReveal";
import { useI18n } from "@/i18n/I18nProvider";

const processIcons = [
  "edit_document",
  "verified_user",
  "password",
  "apartment",
] as const;

export function LawyerAdmissionProcessSection() {
  const { dictionary } = useI18n();
  const { lawyers } = dictionary;

  return (
    <RevealOnScroll
      as="section"
      className="w-full border-t border-outline-variant/50 bg-surface-container-lowest px-margin pt-6 pb-8 sm:pt-8 sm:pb-10 md:pt-8 md:pb-12"
      aria-labelledby="lawyer-process-title"
    >
      <div className="mx-auto w-full max-w-max-width">
        <header className="mx-auto max-w-3xl text-center">
          <p className="font-display-lg text-headline-md text-secondary-fixed-dim">
            {lawyers.processLabel}
          </p>
          <h2
            id="lawyer-process-title"
            className="mt-3 font-display-lg text-headline-md text-primary-container sm:mt-4"
          >
            {lawyers.processTitle}
          </h2>
        </header>

        <StaggerReveal
          className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6"
          role="list"
        >
          {lawyers.processSteps.map((step, index) => (
            <StaggerRevealItem
              key={step.title}
              role="listitem"
              className="relative flex min-w-0 flex-col rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-[0_4px_20px_rgba(13,28,50,0.05)] transition-transform duration-300 sm:p-7"
            >
              <div className="flex items-start justify-between gap-3">
                <MaterialIcon
                  name={processIcons[index] ?? "check_circle"}
                  className="shrink-0 text-3xl text-secondary-fixed-dim"
                />
                <span
                  className="font-display-lg text-headline-md leading-none text-secondary/25"
                  aria-hidden
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-5 font-display-lg text-headline-sm text-primary-container">
                {step.title}
              </h3>
              <p className="mt-3 flex-1 font-body-md text-body-md text-on-surface-variant">
                {step.body}
              </p>
            </StaggerRevealItem>
          ))}
        </StaggerReveal>

        <div className="mt-10 flex justify-center sm:mt-12">
          <Link
            href="/profesional/registro"
            className="inline-flex min-h-12 w-full max-w-md items-center justify-center rounded-lg bg-secondary px-8 py-3 font-label-caps text-label-caps uppercase text-on-secondary transition-colors hover:bg-secondary/90 sm:w-auto"
          >
            {lawyers.startNow}
          </Link>
        </div>
      </div>
    </RevealOnScroll>
  );
}
