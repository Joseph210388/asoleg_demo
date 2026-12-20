"use client";

import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { legalEntity } from "@/features/legal/legal-entity";
import { useI18n } from "@/i18n/I18nProvider";

export function SupportPageContent() {
  const { dictionary } = useI18n();
  const { support } = dictionary;

  return (
    <section className="w-full bg-surface px-margin py-10 sm:py-12 md:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-3xl">
        <FadeIn>
          <header className="border-b border-outline-variant/50 pb-8 sm:pb-10">
            <h1 className="font-display-lg text-headline-md text-primary-container sm:text-headline-lg">
              {support.title}
            </h1>
            <p className="mt-4 font-body-md text-body-md leading-relaxed text-on-surface-variant">
              {support.intro}
            </p>
          </header>
        </FadeIn>

        <div className="mt-8 flex flex-col gap-6 sm:mt-10 sm:gap-8">
          <FadeIn delay={0.05}>
            <article className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container/10 text-primary-container">
                  <MaterialIcon name="mail" className="text-xl" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display-lg text-title-lg text-on-surface">{support.emailTitle}</h2>
                  <p className="mt-2 text-body-md leading-relaxed text-on-surface-variant">
                    {support.emailDescription}
                  </p>
                  <a
                    href={`mailto:${legalEntity.supportEmail}`}
                    className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-primary-container px-5 py-2.5 text-body-sm font-semibold text-on-primary transition-opacity hover:opacity-90"
                  >
                    {support.emailCta}
                  </a>
                  <p className="mt-3 text-body-sm text-on-surface-variant">{legalEntity.supportEmail}</p>
                </div>
              </div>
            </article>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div>
              <h2 className="font-display-lg text-title-lg text-on-surface">{support.topicsTitle}</h2>
              <ul className="mt-4 flex flex-col gap-3 sm:gap-4">
                {support.topics.map((topic) => (
                  <li
                    key={topic.title}
                    className="rounded-2xl border border-outline-variant/50 bg-surface-container-low px-4 py-4 sm:px-5"
                  >
                    <h3 className="text-body-md font-semibold text-on-surface">{topic.title}</h3>
                    <p className="mt-1 text-body-sm leading-relaxed text-on-surface-variant">{topic.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <FadeIn delay={0.15}>
            <article className="rounded-2xl border border-outline-variant/50 bg-surface-container-low px-4 py-4 sm:px-5 sm:py-5">
              <h2 className="text-body-md font-semibold text-on-surface">{support.privacyTitle}</h2>
              <p className="mt-2 text-body-sm leading-relaxed text-on-surface-variant">
                {support.privacyDescription}
              </p>
              <Link
                href="/privacidad"
                className="mt-3 inline-flex text-body-sm font-semibold text-primary-container underline-offset-4 hover:underline"
              >
                {support.privacyCta}
              </Link>
            </article>
          </FadeIn>

          <FadeIn delay={0.2}>
            <p className="text-body-sm leading-relaxed text-on-surface-variant">{support.responseNote}</p>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
