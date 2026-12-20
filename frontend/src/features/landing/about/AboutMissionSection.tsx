"use client";

import Image from "next/image";
import { FadeIn } from "@/components/motion/FadeIn";
import { ABOUT_MISSION_IMAGE_URL } from "@/features/landing/assets/landing-media";
import { useI18n } from "@/i18n/I18nProvider";

export function AboutMissionSection() {
  const { dictionary } = useI18n();
  const { about } = dictionary;

  return (
    <FadeIn as="section" className="w-full" aria-labelledby="about-mission-title">
      <div className="grid min-h-0 grid-cols-1 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-center bg-primary-container px-margin py-12 sm:py-14 md:py-16 lg:py-20">
          <h1
            id="about-mission-title"
            className="font-display-lg text-headline-md text-secondary-fixed-dim"
          >
            {about.missionLabel}
          </h1>

          <p className="mt-6 max-w-3xl font-body-lg text-body-lg leading-relaxed text-on-primary sm:mt-8">
            {about.missionBody}
          </p>

          <div
            className="mt-10 h-px w-full max-w-3xl bg-on-primary-container/25 sm:mt-12"
            aria-hidden
          />

          <ul className="mt-8 grid max-w-3xl grid-cols-1 gap-8 sm:mt-10 sm:grid-cols-3 sm:gap-6">
            {about.missionStats.map((stat) => (
              <li key={stat.value} className="min-w-0">
                <p className="font-display-lg text-headline-md leading-none text-secondary-fixed-dim">
                  {stat.value}
                </p>
                <p className="mt-2 font-body-md text-body-md text-on-primary">
                  {stat.label}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative min-h-[min(55vw,22rem)] w-full lg:min-h-104 xl:min-h-120">
          <Image
            src={ABOUT_MISSION_IMAGE_URL}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 35vw"
            className="object-cover object-center"
            priority
          />
        </div>
      </div>
    </FadeIn>
  );
}
