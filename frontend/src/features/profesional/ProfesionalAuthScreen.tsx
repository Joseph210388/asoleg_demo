"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthFloatingField } from "@/components/auth/AuthFloatingField";
import {
  AuthSlidePanels,
  type AuthPanelMode,
} from "@/components/auth/AuthSlidePanels";
import { API_PATHS } from "@/lib/constants";
import { apiFetch, getErrorMessage } from "@/lib/api";
import {
  getProfesionalToken,
  setProfesionalToken,
} from "@/features/auth/profesional/profesional-session";
import {
  LawyerApplicationForm,
  readLawyerApplicationDraft,
  type LawyerApplicationValues,
} from "@/features/landing/eres-abogado/LawyerApplicationForm";
import { submitLawyerApplication } from "@/features/profesional/services/solicitudes-profesional.service";
import {
  ASOLEG_LOGO_URL,
  PROFESSIONAL_LOGIN_IMAGE_URL,
} from "@/features/landing/assets/landing-media";
import { useI18n } from "@/i18n/I18nProvider";
import { useFormComplete } from "@/lib/use-form-complete";
import { PendingApprovalNotice } from "@/features/profesional/layout/PendingApprovalNotice";

type AuthToken = { access_token: string; primer_login?: boolean };

/** Código con el que el API avisa de que ese correo tiene una solicitud de alta sin revisar. */
const APPLICATION_PENDING_CODE = "APPLICATION_PENDING";

type ProfesionalAuthScreenProps = {
  initialMode?: AuthPanelMode;
};

export function ProfesionalAuthScreen({
  initialMode = "login",
}: ProfesionalAuthScreenProps) {
  const router = useRouter();
  const { dictionary } = useI18n();
  const { auth } = dictionary;
  const [mode, setMode] = useState<AuthPanelMode>(initialMode);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Draft solo en cliente (evita error React #418 de hidratación)
  const [draft, setDraft] = useState<Partial<LawyerApplicationValues> | undefined>();

  const [error, setError] = useState<string | null>(null);
  // El backend no dice qué campo falla, así que se marcan ambos cuando las credenciales son incorrectas
  const [credentialsError, setCredentialsError] = useState<string | null>(null);
  const [applicationPending, setApplicationPending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [applicationSent, setApplicationSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");
  const { formRef, complete } = useFormComplete();

  useEffect(() => {
    setDraft(readLawyerApplicationDraft() ?? undefined);
  }, []);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (getProfesionalToken()) router.replace("/profesional/dashboard");
  }, [router]);

  const switchMode = (next: AuthPanelMode) => {
    setError(null);
    setCredentialsError(null);
    setApplicationPending(false);
    setApplicationSent(false);
    setMode(next);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCredentialsError(null);
    setApplicationPending(false);
    setLoading(true);
    try {
      const { data, ok, status } = await apiFetch<AuthToken & { code?: string }>(API_PATHS.auth.loginProfesional, {
        method: "POST",
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      if (!ok || !data?.access_token) {
        if (status === 403 && data?.code === APPLICATION_PENDING_CODE) {
          setApplicationPending(true);
          return;
        }
        // Solo las credenciales incorrectas (401) van a los campos; el resto, al aviso general
        (status === 401 ? setCredentialsError : setError)(getErrorMessage(data, auth.loginFailed));
        return;
      }
      setProfesionalToken(data.access_token);
      router.replace("/profesional/dashboard");
    } catch {
      setError(auth.noConnection);
    } finally {
      setLoading(false);
    }
  };

  /** Solo envía solicitud: sin contraseña ni acceso hasta aprobación + correo. */
  const handleApplication = async (values: LawyerApplicationValues) => {
    setError(null);
    setLoading(true);
    try {
      const result = await submitLawyerApplication(values);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSentEmail(values.email);
      setApplicationSent(true);
    } catch {
      setError(auth.noConnection);
    } finally {
      setLoading(false);
    }
  };


  const loginPanel = (
    <div className="px-0.5">
      <p className="text-body-md text-on-surface-variant">{auth.lawyerLoginEyebrow}</p>
      <h1 className="mt-2 font-display-lg text-[clamp(1.75rem,4vw,2.25rem)] leading-tight text-on-surface">
        {auth.lawyerLoginTitle}
      </h1>

      <form ref={formRef} onSubmit={handleLogin} className="mt-8 flex flex-col gap-5 sm:mt-10" noValidate>
        <AuthFloatingField
          id="pro-login-email"
          label={auth.email}
          type="email"
          value={loginEmail}
          onChange={(value) => {
            setLoginEmail(value);
            setCredentialsError(null);
            // El aviso habla del correo que se envió: con otro ya no vale
            setApplicationPending(false);
          }}
          error={credentialsError}
          hideError
          describedBy={credentialsError ? "pro-login-password-error" : undefined}
          required
          autoComplete="email"
          placeholder="example@email.com"
          trailingIcon="mail"
        />
        <AuthFloatingField
          id="pro-login-password"
          label={auth.password}
          type="password"
          value={loginPassword}
          onChange={(value) => {
            setLoginPassword(value);
            setCredentialsError(null);
          }}
          error={credentialsError}
          errorId="pro-login-password-error"
          required
          minLength={6}
          autoComplete="current-password"
          showPasswordToggle
          passwordVisible={showLoginPassword}
          onTogglePassword={() => setShowLoginPassword((v) => !v)}
        />

        {applicationPending ? (
          <PendingApprovalNotice title={auth.applicationPendingTitle} body={auth.applicationPendingBody} />
        ) : null}

        {error && mode === "login" ? (
          <p role="alert" className="rounded-xl bg-error-container px-3 py-2 text-body-md text-on-error-container">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={(loading && mode === "login") || !complete}
          className="min-h-12 w-full rounded-xl bg-primary-container px-6 py-3 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading && mode === "login" ? auth.signingIn : auth.signIn}
        </button>
      </form>

      <p className="mt-8 text-center text-body-md text-on-surface-variant sm:mt-10">
        {auth.newLawyer}
        <button
          type="button"
          onClick={() => switchMode("register")}
          className="font-semibold text-primary-container hover:underline"
        >
          {auth.registerLawyer}
        </button>
      </p>
    </div>
  );

  const registerPanel = (
    <div className="px-0.5">
      <h1 className="font-display-lg text-[clamp(1.5rem,3.5vw,2rem)] leading-tight text-on-surface">
        {auth.professionalRegisterTitle}
      </h1>

      {applicationSent ? (
        <div className="mt-8 rounded-xl border border-outline-variant/50 bg-surface-container-low px-4 py-5">
          <p className="text-body-md font-medium text-on-surface">
            {auth.applicationSubmittedTitle}
          </p>
          <p className="mt-2 text-body-md text-on-surface-variant">
            {auth.applicationSubmittedBody.replace("{email}", sentEmail)}
          </p>
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary-container px-6 py-3 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90"
          >
            {auth.signIn}
          </button>
        </div>
      ) : (
        <div className="mt-6 sm:mt-8">
          <LawyerApplicationForm
            initialValues={draft ?? undefined}
            loading={loading && mode === "register"}
            error={error && mode === "register" ? error : null}
            submitLabel={
              loading && mode === "register"
                ? auth.sendingApplication
                : auth.createProfessionalAccount
            }
            onSubmit={(values) => {
              void handleApplication(values);
            }}
          />
        </div>
      )}

      {!applicationSent ? (
        <p className="mt-6 text-center text-body-md text-on-surface-variant">
          {auth.alreadyHaveAccount}{" "}
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="font-semibold text-primary-container hover:underline"
          >
            {auth.signIn}
          </button>
        </p>
      ) : null}
    </div>
  );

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
          <AuthSlidePanels
            mode={mode}
            loginPanel={loginPanel}
            registerPanel={registerPanel}
          />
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
