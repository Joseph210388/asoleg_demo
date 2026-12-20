"use client";

import Image from "next/image";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import {
  ABOUT_VISION_IMAGE_BUST_URL,
  ABOUT_VISION_IMAGE_HANDSHAKE_URL,
} from "@/features/landing/assets/landing-media";
import { useI18n } from "@/i18n/I18nProvider";

const visionIcons = ["public", "workspace_premium"] as const;

export function AboutVisionSection() {
  const { dictionary } = useI18n();
  const { about } = dictionary;

  return (
    <RevealOnScroll
      as="section"
      className="w-full border-t border-outline-variant/30 bg-surface-container-low px-margin py-section-padding"
      aria-labelledby="about-vision-title"
    >
      <div className="mx-auto grid w-full max-w-max-width grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-12 xl:gap-16">
        <div className="grid min-h-0 grid-cols-1 items-end gap-4 sm:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] sm:min-h-80 sm:gap-4 lg:min-h-88">
          <div className="relative aspect-4/5 w-full min-h-48 overflow-hidden sm:aspect-auto sm:min-h-72 lg:min-h-88">
            <Image
              src={ABOUT_VISION_IMAGE_BUST_URL}
              alt=""
              fill
              sizes="(max-width: 1024px) 40vw, 18vw"
              className="object-cover object-center"
              loading="eager"
              fetchPriority="low"
            />
          </div>
          <div className="relative aspect-square w-full max-w-xs justify-self-center sm:max-w-none">
            <Image
              src={ABOUT_VISION_IMAGE_HANDSHAKE_URL}
              alt=""
              fill
              sizes="(max-width: 1024px) 45vw, 20vw"
              className="object-cover object-center"
              loading="eager"
              fetchPriority="low"
            />
          </div>
        </div>

        <div className="min-w-0">
          <p className="font-display-lg text-headline-md text-secondary-fixed-dim">
            {about.visionLabel}
          </p>
          <h2
            id="about-vision-title"
            className="mt-4 font-display-lg text-headline-md text-primary-container sm:mt-5"
          >
            {about.visionTitle}
          </h2>

          <ul className="mt-8 flex flex-col gap-6 sm:mt-10 sm:gap-8">
            {about.visionItems.map((item, index) => (
              <li key={item.body} className="flex gap-4 sm:gap-5">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center border border-secondary/35 bg-surface sm:h-12 sm:w-12"
                  aria-hidden
                >
                  <MaterialIcon
                    name={visionIcons[index] ?? "verified"}
                    className="text-2xl text-secondary-fixed-dim"
                  />
                </div>
                <p className="pt-0.5 font-body-md text-body-md text-on-surface-variant sm:text-body-lg">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </RevealOnScroll>
  );
}
