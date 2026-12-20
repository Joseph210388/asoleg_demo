"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FieldError } from "@/components/ui/FieldError";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  getAdminToken,
  getPublicApiBase,
  isAdminRememberEnabled,
  setAdminToken,
} from "@/features/auth/admin/admin-session";
import { ASOLEG_LOGO_URL, ADMIN_LOGIN_BACKGROUND_URL } from "@/features/landing/assets/landing-media";
import { useI18n } from "@/i18n/I18nProvider";
import { useFormComplete } from "@/lib/use-form-complete";

type LoginResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

export function AdminLoginScreen() {
  const router = useRouter();
  const { dictionary } = useI18n();
  const { auth } = dictionary;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(() =>
    typeof window !== "undefined" ? isAdminRememberEnabled() : false,
  );
  const [error, setError] = useState<string | null>(null);
  // El backend no dice qué campo falla, así que se marcan ambos cuando las credenciales son incorrectas
  const [credentialsError, setCredentialsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const { formRef, complete } = useFormComplete();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (getAdminToken()) {
      router.replace("/admin/dashboard");
      return;
    }
    setCheckingSession(false);
  }, [router]);

  const apiBase = getPublicApiBase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCredentialsError(null);
    if (!apiBase) {
      setError(auth.missingApiEnv);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = (await res.json().catch(() => null)) as
        | LoginResponse
        | { message?: string | string[]; error?: string }
        | null;
      if (!res.ok) {
        const msg =
          typeof data === "object" && data !== null && "message" in data
            ? data.message
            : auth.loginFailed;
        // Solo las credenciales incorrectas (401) van a los campos; el resto, al aviso general
        (res.status === 401 ? setCredentialsError : setError)(Array.isArray(msg) ? msg.join(", ") : String(msg));
        return;
      }
      if (
        data &&
        "access_token" in data &&
        typeof data.access_token === "string"
      ) {
        setAdminToken(data.access_token, { remember });
        setPassword("");
        router.replace("/admin/dashboard");
      } else {
        setError(auth.unexpectedResponse);
      }
    } catch {
      setError(auth.adminConnectionError);
    } finally {
      setLoading(false);
    }
  };


  if (checkingSession) {
    return (
      <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-margin">
        <AdminLoginBackground />
        <p className="relative z-10 text-body-md text-on-surface-variant">{auth.checkingSession}</p>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden px-margin py-8 sm:py-10">
      <AdminLoginBackground />

      <Link href="/" className="relative z-10 inline-flex w-fit items-center gap-3">
        <Image
          src={ASOLEG_LOGO_URL}
          alt="ASOLEG"
          width={36}
          height={36}
          className="h-9 w-9 object-contain"
        />
        <span className="font-display-lg text-headline-sm text-on-surface">ASOLEG</span>
      </Link>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-8">
        <section className="w-full max-w-md rounded-2xl border border-outline-variant/80 bg-surface-container-lowest p-6 shadow-[0_8px_40px_rgba(13,28,50,0.06)] sm:p-8">
          <p className="text-body-md text-on-surface-variant">{auth.enterDetails}</p>
          <h1 className="mt-2 font-display-lg text-[clamp(1.5rem,3vw,2rem)] leading-tight text-on-surface">
            {auth.welcomeBack}
          </h1>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col gap-5"
            noValidate
          >
            <div className="flex flex-col gap-2">
              <label htmlFor="admin-email" className="text-body-md font-medium text-on-surface">
                {auth.email}
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setCredentialsError(null);
                }}
                aria-describedby={credentialsError ? "admin-login-error" : undefined}
                className="min-h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 text-body-md text-on-surface outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/15"
              />
              <FieldError error={credentialsError} hideMessage />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="admin-password" className="text-body-md font-medium text-on-surface">
                {auth.password}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setCredentialsError(null);
                  }}
                  className="min-h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 pr-12 text-body-md text-on-surface outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 flex min-h-8 min-w-8 -translate-y-1/2 items-center justify-center rounded-lg text-on-surface-variant"
                  aria-label={showPassword ? auth.hidePassword : auth.showPassword}
                >
                  <MaterialIcon
                    name={showPassword ? "visibility_off" : "visibility"}
                  />
                </button>
              </div>
              <FieldError error={credentialsError} id="admin-login-error" />
              {error ? (
                <p role="alert" className="text-xs text-error">
                  {error}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-body-md text-on-surface-variant">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-outline accent-primary-container"
                />
                {auth.rememberMe}
              </label>
              <Link
                href="#"
                className="text-body-md font-medium text-primary-container hover:underline"
                onClick={(e) => e.preventDefault()}
              >
                {auth.forgotPassword}
              </Link>
            </div>


            <button
              type="submit"
              disabled={loading || !complete}
              className="min-h-12 w-full rounded-xl bg-primary-container px-6 py-3 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? auth.adminSigningIn : auth.adminSignIn}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

/** Imagen de fondo a pantalla completa con velo para legibilidad del formulario. */
function AdminLoginBackground() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <Image
        src={ADMIN_LOGIN_BACKGROUND_URL}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-surface-container-low/80 sm:bg-surface-container-low/72" />
    </div>
  );
}
