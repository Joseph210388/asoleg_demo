"use client";

import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

/** Preguntas frecuentes en acordeón. <details> da el plegado y el teclado sin JavaScript extra. */
export function FaqPageContent() {
  const { dictionary } = useI18n();
  const { faq } = dictionary;

  return (
    <section className="w-full bg-surface px-margin py-10 sm:py-12 md:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-3xl">
        <FadeIn>
          <header className="border-b border-outline-variant/50 pb-8 sm:pb-10">
            <h1 className="font-display-lg text-headline-md text-primary-container sm:text-headline-lg">
              {faq.title}
            </h1>
            <p className="mt-4 font-body-md text-body-md leading-relaxed text-on-surface-variant">
              {faq.intro}
            </p>
          </header>
        </FadeIn>

        <FadeIn delay={0.05}>
          <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:gap-4">
            {faq.items.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-outline-variant/60 bg-surface-container-lowest open:border-primary-container/40"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-left font-medium text-on-surface sm:px-5 [&::-webkit-details-marker]:hidden">
                  <span className="text-body-md">{item.question}</span>
                  <MaterialIcon
                    name="expand_more"
                    className="shrink-0 text-2xl text-primary-container transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <p className="px-4 pb-5 text-body-md leading-relaxed text-on-surface-variant sm:px-5">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <article className="mt-10 rounded-2xl border border-outline-variant/50 bg-surface-container-low px-4 py-5 sm:px-6 sm:py-6">
            <h2 className="font-display-lg text-title-lg text-on-surface">{faq.contactTitle}</h2>
            <p className="mt-2 text-body-md leading-relaxed text-on-surface-variant">{faq.contactBody}</p>
            <Link
              href="/soporte"
              className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-primary-container px-5 py-2.5 text-body-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
            >
              {faq.contactCta}
            </Link>
          </article>
        </FadeIn>
      </div>
    </section>
  );
}
