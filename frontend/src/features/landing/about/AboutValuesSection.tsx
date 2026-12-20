"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { StaggerReveal, StaggerRevealItem } from "@/components/motion/StaggerReveal";
import { useI18n } from "@/i18n/I18nProvider";

const valueIcons = ["shield", "visibility", "adjust", "favorite"] as const;

export function AboutValuesSection() {
  const { dictionary } = useI18n();
  const { about } = dictionary;

  return (
    <RevealOnScroll
      as="section"
      className="w-full border-t border-outline-variant/30 bg-surface px-margin py-section-padding"
      aria-labelledby="about-values-title"
    >
      <div className="mx-auto w-full max-w-max-width">
        <header className="mx-auto max-w-3xl text-center">
          <p className="font-display-lg text-headline-md text-secondary-fixed-dim">
            {about.valuesLabel}
          </p>
          <h2
            id="about-values-title"
            className="mt-4 font-display-lg text-headline-md text-primary-container sm:mt-5"
          >
            {about.valuesTitle}
          </h2>
        </header>

        <StaggerReveal
          className="mt-12 grid grid-cols-1 gap-10 sm:mt-14 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-6 xl:gap-10"
          role="list"
        >
          {about.values.map((item, index) => (
            <StaggerRevealItem
              key={item.title}
              role="listitem"
              className="flex min-w-0 flex-col items-center text-center"
            >
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-secondary/35 bg-surface sm:h-18 sm:w-18"
                aria-hidden
              >
                <MaterialIcon
                  name={valueIcons[index] ?? "verified"}
                  className="text-3xl text-secondary-fixed-dim"
                />
              </div>
              <h3 className="mt-5 font-display-lg text-headline-sm text-primary-container sm:mt-6">
                {item.title}
              </h3>
              <p className="mt-3 max-w-xs font-body-md text-body-md text-on-surface-variant">
                {item.body}
              </p>
            </StaggerRevealItem>
          ))}
        </StaggerReveal>
      </div>
    </RevealOnScroll>
  );
}
