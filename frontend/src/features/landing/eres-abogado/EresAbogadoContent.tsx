"use client";

import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { LawyerAdmissionProcessSection } from "@/features/landing/eres-abogado/LawyerAdmissionProcessSection";
import { LawyerVerificationSection } from "@/features/landing/eres-abogado/LawyerVerificationSection";
import { LawyerOnboardingIllustration } from "@/features/landing/eres-abogado/LawyerOnboardingIllustration";
import { useI18n } from "@/i18n/I18nProvider";

export function EresAbogadoContent() {
  const { dictionary } = useI18n();
  const { lawyers } = dictionary;

  return (
    <>
      <FadeIn as="section" className="w-full bg-surface px-margin py-7 pb-6 sm:py-9 sm:pb-7 md:pt-[46px] md:pb-[46px]">
        <div className="mx-auto w-full max-w-max-width">
          <nav
            className="mb-4 flex flex-wrap items-center gap-1 text-body-md text-on-surface-variant sm:mb-6"
            aria-label={lawyers.navigationLabel}
          >
            <Link href="/" className="hover:text-primary hover:underline">
              ASOLEG
            </Link>
            <MaterialIcon name="chevron_right" className="text-base" />
            <span>{lawyers.breadcrumbArea}</span>
            <MaterialIcon name="chevron_right" className="text-base" />
            <span className="text-on-surface">{lawyers.breadcrumbCurrent}</span>
          </nav>

          <article className="overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface-container-lowest shadow-[0_4px_24px_rgba(13,28,50,0.08)]">
            <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-8 md:gap-10 md:p-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12 lg:p-12">
              <div className="min-w-0">
                <h1 className="font-display-lg text-headline-md text-on-surface">
                  {lawyers.heroTitle}
                </h1>

                <ul className="mt-6 flex flex-col gap-4 sm:mt-8 sm:gap-5">
                  {lawyers.highlights.map((item) => (
                    <li key={item.emphasis} className="flex gap-3 sm:gap-4">
                      <MaterialIcon
                        name="check_circle"
                        className="mt-0.5 shrink-0 text-xl text-secondary sm:text-2xl"
                      />
                      <p className="text-body-md text-on-surface sm:text-body-lg">
                        <strong className="font-semibold text-on-surface">
                          {item.emphasis}
                        </strong>
                        {item.rest}
                      </p>
                    </li>
                  ))}
                </ul>

                <p className="mt-6 text-body-md text-on-surface-variant sm:mt-8">
                  {lawyers.plansTextBefore}
                  <Link href="/planes" className="text-primary hover:underline">
                    {lawyers.plansLink}
                  </Link>
                  .
                </p>

                <div className="mt-8 sm:mt-10">
                  <Link
                    href="/profesional/registro"
                    className="inline-flex min-h-12 w-full max-w-md items-center justify-center rounded-lg bg-secondary px-8 py-3 font-label-caps text-label-caps uppercase text-on-secondary transition-colors hover:bg-secondary/90 sm:w-auto"
                  >
                    {lawyers.publishCta}
                  </Link>
                </div>
              </div>

              <LawyerOnboardingIllustration />
            </div>
          </article>
        </div>
      </FadeIn>

      <LawyerAdmissionProcessSection />

      <LawyerVerificationSection />
    </>
  );
}
