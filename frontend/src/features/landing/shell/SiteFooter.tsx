"use client";

import Image from "next/image";
import Link from "next/link";
import { ASOLEG_LOGO_URL } from "@/features/landing/assets/landing-media";
import { useCookieConsent } from "@/features/legal/CookieConsentProvider";
import { useI18n } from "@/i18n/I18nProvider";

export function SiteFooter() {
  const { dictionary } = useI18n();
  const { footer } = dictionary;
  const { openPreferences } = useCookieConsent();

  return (
    <footer className="bg-primary-container text-on-primary">
      <div className="mx-auto w-full max-w-max-width px-margin pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-14 lg:pb-14">
        <div className="flex flex-col gap-10 min-[480px]:gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
          <div className="min-w-0 max-w-sm shrink-0 lg:max-w-xs xl:max-w-sm">
            {/* Cuadro blanco: el símbolo es azul marino y no se vería sobre el fondo azul del footer */}
            <Image
              src={ASOLEG_LOGO_URL}
              alt="ASOLEG"
              width={40}
              height={40}
              className="mb-4 h-9 w-9 rounded-md bg-white p-1 object-contain sm:h-10 sm:w-10"
            />
            <p className="text-[0.8125rem] leading-relaxed text-on-primary-container sm:text-sm">
              {footer.tagline}
            </p>
          </div>

          <nav
            className="grid w-full grid-cols-2 gap-x-6 gap-y-8 sm:gap-x-8 lg:ml-auto lg:w-full lg:max-w-[38rem] lg:grid-cols-4 lg:gap-x-8 xl:max-w-[42rem] xl:gap-x-10"
            aria-label={footer.siteLinks}
          >
            {footer.columns.map((col) => (
              <div key={col.title} className="flex min-w-0 flex-col gap-2 sm:gap-2.5">
                <h4 className="font-label-caps text-[0.625rem] uppercase tracking-[0.12em] text-on-primary sm:text-[0.6875rem]">
                  {col.title}
                </h4>
                <ul className="flex flex-col gap-1.5 sm:gap-2">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-[0.8125rem] text-on-primary-container transition-colors hover:text-on-primary sm:text-sm"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-20 sm:mt-24 lg:mt-28 xl:mt-32">
          <div className="flex items-center gap-3 sm:gap-6">
            <div
              className="h-px min-w-0 flex-1 bg-on-primary-container/35"
              aria-hidden
            />
            <p
              className="shrink-0 font-display-lg text-[clamp(2rem,12vw,7.5rem)] leading-none tracking-tight text-on-primary"
              aria-label="ASOLEG"
            >
              ASOLEG
            </p>
            <div
              className="h-px min-w-0 flex-1 bg-on-primary-container/35"
              aria-hidden
            />
          </div>

          <div className="mt-6 flex flex-col items-center gap-3 sm:mt-8">
            <button
              type="button"
              onClick={openPreferences}
              className="text-[0.8125rem] font-medium text-on-primary underline-offset-4 transition-colors hover:text-on-primary-container hover:underline sm:text-sm"
            >
              {footer.manageCookies}
            </button>
            <p className="text-center font-label-caps text-[0.6875rem] uppercase tracking-[0.14em] text-on-primary-container sm:text-label-caps">
              © {new Date().getFullYear()} {footer.copyright}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
