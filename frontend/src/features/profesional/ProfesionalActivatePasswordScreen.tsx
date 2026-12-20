"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AuthFloatingField } from "@/components/auth/AuthFloatingField";
import {
  ASOLEG_LOGO_URL,
  PROFESSIONAL_LOGIN_IMAGE_URL,
} from "@/features/landing/assets/landing-media";
import { activateProfesionalAccount } from "@/features/profesional/services/solicitudes-profesional.service";
import { useI18n } from "@/i18n/I18nProvider";
import { useFormComplete } from "@/lib/use-form-complete";

/**
 * Pantalla del enlace del correo tras aprobación admin:
 * el abogado crea su contraseña y la confirma.
 */
export function ProfesionalActivatePasswordScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dictionary } = useI18n();
  const { auth } = dictionary;

  const token = searchParams.get("token")?.trim() ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Errores de las comprobaciones propias, cada uno bajo su campo
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { formRef, complete } = useFormComplete();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setPasswordError(null);
    setConfirmError(null);

    if (!token) {
      setError(auth.activateMissingToken);
      return;
    }
    if (password.trim().length < 8) {
      setPasswordError(auth.applicationPasswordMin);
      return;
    }
    if (password !== confirmPassword) {
      setConfirmError(auth.passwordsMismatch);
      return;
    }

    setLoading(true);
    try {
      const result = await activateProfesionalAccount(token, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDone(true);
    } catch {
      setError(auth.noConnection);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col md:grid md:grid-cols-2">
      <div className="flex min-h-0 flex-1 flex-col bg-surface-container-lowest px-margin py-6 sm:py-8">
        <Link href="/" className="inline-flex w-fit items-center gap-3">
          <Image
            src={ASOLEG_LOGO_URL}
            alt="ASOLEG"
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
          />
          <span className="font-display-lg text-headline-sm text-on-surface">ASOLEG</span>
        </Link>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8 sm:py-12">
          <p className="text-body-md text-on-surface-variant">{auth.lawyerLoginEyebrow}</p>
          <h1 className="mt-2 font-display-lg text-[clamp(1.75rem,4vw,2.25rem)] leading-tight text-on-surface">
            {auth.activatePasswordTitle}
          </h1>
          <p className="mt-2 text-body-md text-on-surface-variant">
            {auth.activatePasswordHint}
          </p>

          {done ? (
            <div className="mt-8 rounded-xl border border-outline-variant/50 bg-surface-container-low px-4 py-5">
              <p className="text-body-md font-medium text-on-surface">
                {auth.activateSuccessTitle}
              </p>
              <p className="mt-2 text-body-md text-on-surface-variant">
                {auth.activateSuccessBody}
              </p>
              <button
                type="button"
                onClick={() => router.push("/profesional")}
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary-container px-6 py-3 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90"
              >
                {auth.signIn}
              </button>
            </div>
          ) : (
            <form
              ref={formRef}
              onSubmit={(e) => {
                void handleSubmit(e);
              }}
              className="mt-8 flex flex-col gap-5"
              noValidate
            >
              <AuthFloatingField
                id="activate-password"
                label={auth.password}
                type="password"
                value={password}
                onChange={setPassword}
                error={passwordError}
                required
                minLength={8}
                autoComplete="new-password"
                showPasswordToggle
                passwordVisible={showPassword}
                onTogglePassword={() => setShowPassword((v) => !v)}
              />
              <AuthFloatingField
                id="activate-password-confirm"
                label={auth.confirmPassword}
                type="password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                error={confirmError}
                required
                minLength={8}
                autoComplete="new-password"
                showPasswordToggle
                passwordVisible={showConfirm}
                onTogglePassword={() => setShowConfirm((v) => !v)}
              />

              {error ? (
                <p
                  role="alert"
                  className="rounded-xl bg-error-container px-3 py-2 text-body-md text-on-error-container"
                >
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading || !complete}
                className="min-h-12 w-full rounded-xl bg-primary-container px-6 py-3 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {loading ? auth.settingPassword : auth.setPassword}
              </button>
            </form>
          )}
        </div>

        <p className="pb-2 text-center text-body-md text-on-surface-variant md:text-left">
          <Link href="/" className="hover:underline">
            {auth.backToPublic}
          </Link>
        </p>
      </div>

      <div className="relative hidden min-h-[min(36vh,18rem)] md:block md:min-h-0">
        <Image
          src={PROFESSIONAL_LOGIN_IMAGE_URL}
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-primary-container/10" aria-hidden />
      </div>
    </div>
  );
}
