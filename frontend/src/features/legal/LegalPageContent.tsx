"use client";

import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import {
  formatLegalText,
  legalEntity,
  LEGAL_COOKIES_LINK_MARKER,
  LEGAL_HIGHLIGHT_MARKER,
  LEGAL_ODR_LINK_MARKER,
} from "@/features/legal/legal-entity";
import { useI18n } from "@/i18n/I18nProvider";
import type { LegalDocumentKey } from "@/i18n/dictionaries/types";

type LegalPageContentProps = {
  document: LegalDocumentKey;
};

type LegalParagraphProps = {
  text: string;
  cookiesLinkLabel: string;
  odrLinkLabel: string;
  format: (value: string) => string;
};

function renderInlineLegalLinks(
  text: string,
  cookiesLinkLabel: string,
  odrLinkLabel: string,
) {
  const parts = text.split(
    new RegExp(
      `(${LEGAL_COOKIES_LINK_MARKER.replace(/[{}]/g, "\\$&")}|${LEGAL_ODR_LINK_MARKER.replace(/[{}]/g, "\\$&")})`,
    ),
  );

  return parts.map((part, index) => {
    if (part === LEGAL_COOKIES_LINK_MARKER) {
      return (
        <Link
          key={`cookies-${index}`}
          href="/cookies"
          className="font-medium text-primary-container underline-offset-4 hover:underline"
        >
          {cookiesLinkLabel}
        </Link>
      );
    }
    if (part === LEGAL_ODR_LINK_MARKER) {
      return (
        <a
          key={`odr-${index}`}
          href={legalEntity.odrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary-container underline-offset-4 hover:underline"
        >
          {odrLinkLabel}
        </a>
      );
    }
    return <span key={`text-${index}`}>{part}</span>;
  });
}

function LegalParagraph({
  text,
  cookiesLinkLabel,
  odrLinkLabel,
  format,
}: LegalParagraphProps) {
  const formatted = format(text);
  const isHighlight = formatted.startsWith(LEGAL_HIGHLIGHT_MARKER);
  const body = isHighlight
    ? formatted.slice(LEGAL_HIGHLIGHT_MARKER.length).trim()
    : formatted;

  const content = renderInlineLegalLinks(body, cookiesLinkLabel, odrLinkLabel);

  if (isHighlight) {
    return (
      <aside
        className="rounded-2xl border border-primary-container/35 bg-primary-container/10 px-4 py-4 sm:px-5 sm:py-5"
        role="note"
      >
        <p className="font-body-md text-body-md font-semibold leading-relaxed text-on-surface">
          {content}
        </p>
      </aside>
    );
  }

  return (
    <p className="font-body-md text-body-md leading-relaxed text-on-surface-variant">
      {content}
    </p>
  );
}

export function LegalPageContent({ document }: LegalPageContentProps) {
  const { dictionary, locale } = useI18n();
  const { legal } = dictionary;
  const content = legal.documents[document];
  const t = (text: string) => formatLegalText(text, locale);

  return (
    <article className="w-full bg-surface px-margin py-10 sm:py-12 md:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-3xl">
        <aside
          className="mb-8 rounded-2xl border border-secondary/30 bg-secondary-container/40 px-4 py-4 sm:mb-10 sm:px-5 sm:py-5"
          role="note"
        >
          <p className="text-body-sm leading-relaxed text-on-surface">{t(legal.common.disclaimer)}</p>
        </aside>
        <FadeIn>
          <header className="border-b border-outline-variant/50 pb-8 sm:pb-10">
            <p className="font-label-caps text-[0.6875rem] uppercase tracking-[0.14em] text-on-surface-variant">
              {legal.common.sectionLabel}
            </p>
            <h1 className="mt-3 font-display-lg text-headline-md text-primary-container sm:text-headline-lg">
              {t(content.title)}
            </h1>
            <p className="mt-4 font-body-md text-body-md leading-relaxed text-on-surface-variant">
              {t(content.intro)}
            </p>
            <p className="mt-4 text-body-sm text-on-surface-variant">
              {legal.common.lastUpdatedLabel}:{" "}
              <time dateTime="2026-06-24">{t(content.lastUpdated)}</time>
            </p>
          </header>
        </FadeIn>

        {content.showTableOfContents ? (
          <FadeIn delay={0.05}>
            <nav
              className="mt-8 rounded-2xl border border-outline-variant/50 bg-surface-container-lowest px-4 py-4 sm:px-5 sm:py-5"
              aria-label={legal.common.tableOfContentsLabel}
            >
              <h2 className="text-body-sm font-semibold text-on-surface">
                {legal.common.tableOfContentsLabel}
              </h2>
              <ol className="mt-3 flex flex-col gap-2 sm:grid sm:grid-cols-2 sm:gap-x-6">
                {content.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#legal-${document}-${section.id}`}
                      className="text-body-sm text-primary-container underline-offset-4 hover:underline"
                    >
                      {t(section.title)}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </FadeIn>
        ) : null}

        <div className="mt-8 flex flex-col gap-8 sm:mt-10 sm:gap-10">
          {content.sections.map((section, index) => (
            <FadeIn key={section.id} delay={0.04 * index}>
              <section
                id={`legal-${document}-${section.id}`}
                aria-labelledby={`legal-heading-${document}-${section.id}`}
                className="scroll-mt-24"
              >
                <h2
                  id={`legal-heading-${document}-${section.id}`}
                  className="font-display-lg text-title-lg text-on-surface"
                >
                  {t(section.title)}
                </h2>
                <div className="mt-3 flex flex-col gap-3">
                  {section.paragraphs.map((paragraph) => (
                    <LegalParagraph
                      key={paragraph}
                      text={paragraph}
                      cookiesLinkLabel={legal.common.cookiesLinkLabel}
                      odrLinkLabel={legal.common.odrLinkLabel}
                      format={t}
                    />
                  ))}
                </div>
                {section.bullets && section.bullets.length > 0 ? (
                  <ul className="mt-4 list-disc space-y-2 pl-5">
                    {section.bullets.map((item) => (
                      <li
                        key={item}
                        className="font-body-md text-body-md leading-relaxed text-on-surface-variant"
                      >
                        {t(item)}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.table ? (
                  <div className="mt-4 w-full overflow-x-auto rounded-2xl border border-outline-variant/60">
                    <table className="w-full min-w-160 border-collapse text-left text-body-sm">
                      <thead className="bg-surface-container-low">
                        <tr>
                          {section.table.headers.map((header) => (
                            <th
                              key={header}
                              scope="col"
                              className="border-b border-outline-variant/60 px-3 py-3 font-semibold text-on-surface sm:px-4"
                            >
                              {t(header)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row) => (
                          <tr key={row.name} className="border-b border-outline-variant/40 last:border-b-0">
                            <td className="px-3 py-3 font-medium text-on-surface sm:px-4">{t(row.name)}</td>
                            <td className="px-3 py-3 text-on-surface-variant sm:px-4">{t(row.type)}</td>
                            <td className="px-3 py-3 text-on-surface-variant sm:px-4">{t(row.purpose)}</td>
                            <td className="px-3 py-3 text-on-surface-variant sm:px-4">{t(row.duration)}</td>
                            <td className="px-3 py-3 text-on-surface-variant sm:px-4">{t(row.provider)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </section>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.2}>
          <nav
            className="mt-10 flex flex-col gap-3 border-t border-outline-variant/50 pt-8 sm:mt-12 sm:flex-row sm:flex-wrap sm:gap-4"
            aria-label={legal.common.relatedTitle}
          >
            <span className="w-full text-body-sm font-semibold text-on-surface">
              {legal.common.relatedTitle}
            </span>
            {legal.relatedLinks
              .filter((link) => link.document !== document)
              .map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-body-md font-medium text-primary-container underline-offset-4 hover:underline"
                >
                  {link.label}
                </Link>
              ))}
          </nav>
        </FadeIn>
      </div>
    </article>
  );
}
