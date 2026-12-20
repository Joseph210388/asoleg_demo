"use client";

import { useState } from "react";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  LawyerApplicationForm,
  type LawyerApplicationValues,
} from "@/features/landing/eres-abogado/LawyerApplicationForm";
import { submitLawyerApplication } from "@/features/profesional/services/solicitudes-profesional.service";
import { useI18n } from "@/i18n/I18nProvider";

export function LawyerVerificationSection() {
  const { dictionary } = useI18n();
  const { lawyers, auth } = dictionary;
  const { verification } = lawyers;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  const handleSubmit = async (values: LawyerApplicationValues) => {
    setError(null);
    setLoading(true);
    try {
      const result = await submitLawyerApplication(values);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSentEmail(values.email);
    } catch {
      setError(auth.noConnection);
    } finally {
      setLoading(false);
    }
  };

  return (
    <RevealOnScroll
      as="section"
      className="w-full bg-surface-container-low px-margin py-section-padding"
      aria-labelledby="lawyer-verification-title"
    >
      <div className="mx-auto grid w-full max-w-max-width grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-12 xl:gap-16">
        <div className="min-w-0">
          <h2
            id="lawyer-verification-title"
            className="font-display-lg text-headline-md text-primary-container"
          >
            {verification.title}
          </h2>
          <p className="mt-4 font-body-lg text-body-lg text-on-surface-variant sm:mt-5">
            {verification.intro}
          </p>

          <ul className="mt-8 flex flex-col gap-6 sm:mt-10 sm:gap-8">
            {verification.benefits.map((item) => (
              <li key={item.title} className="flex gap-4">
                <span
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-secondary/35 bg-surface"
                  aria-hidden
                >
                  <MaterialIcon
                    name="check"
                    className="text-lg text-secondary-fixed-dim"
                  />
                </span>
                <div className="min-w-0">
                  <h3 className="font-label-caps text-label-caps uppercase tracking-[0.12em] text-primary-container">
                    {item.title}
                  </h3>
                  <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-6 shadow-[0_8px_32px_rgba(13,28,50,0.08)] sm:p-8">
          {sentEmail ? (
            <div>
              <p className="text-body-md font-medium text-on-surface">
                {auth.applicationSubmittedTitle}
              </p>
              <p className="mt-2 text-body-md text-on-surface-variant">
                {auth.applicationSubmittedBody.replace("{email}", sentEmail)}
              </p>
            </div>
          ) : (
            <LawyerApplicationForm
              loading={loading}
              error={error}
              onSubmit={(values) => {
                void handleSubmit(values);
              }}
            />
          )}
        </div>
      </div>
    </RevealOnScroll>
  );
}
