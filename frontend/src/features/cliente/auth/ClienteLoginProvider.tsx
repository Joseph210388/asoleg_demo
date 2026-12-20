"use client";

import { PopupHeader } from "@/components/ui/PopupHeader";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AuthSlidePanels,
  type AuthPanelMode,
} from "@/components/auth/AuthSlidePanels";
import { AuthFloatingField } from "@/components/auth/AuthFloatingField";
import { FieldError } from "@/components/ui/FieldError";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { findApiErrorField, localizeApiError } from "@/lib/field-errors";
import { API_PATHS } from "@/lib/constants";
import { apiFetch, getErrorMessage } from "@/lib/api";
import {
  getClienteToken,
  setClienteToken,
} from "@/features/auth/cliente/cliente-session";
import {
  clearPendingFavoriteBufeteId,
  setFavoriteSaveErrorMessage,
} from "@/features/bufetes/bufete-favorites";
import { ASOLEG_LOGO_URL } from "@/features/landing/assets/landing-media";
import { ProvinceSelect } from "@/features/locations/ProvinceSelect";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";
import { useFormComplete } from "@/lib/use-form-complete";

type AuthToken = { access_token: string; primer_login?: boolean };

const registerFields = ["nombre", "apellidos", "email", "telefono", "provincia"] as const;

const CLIENTE_AUTH_PATHS = ["/cliente", "/cliente/registro"] as const;

function isClienteAuthPath(path: string): boolean {
  return (CLIENTE_AUTH_PATHS as readonly string[]).includes(path);
}

/** Tras login/registro: solo sale de rutas de auth; en el resto permanece en la página actual */
function finishClienteAuth(pathname: string, router: ReturnType<typeof useRouter>): void {
  if (isClienteAuthPath(pathname)) {
    router.replace("/");
  }
}

type ClienteLoginContextValue = {
  openLogin: () => void;
  openRegister: () => void;
  closeLogin: () => void;
  isOpen: boolean;
};

const ClienteLoginContext = createContext<ClienteLoginContextValue | null>(null);

export function useClienteLogin() {
  const ctx = useContext(ClienteLoginContext);
  if (!ctx) {
    throw new Error("useClienteLogin debe usarse dentro de ClienteLoginProvider");
  }
  return ctx;
}

type ClienteLoginProviderProps = {
  children: React.ReactNode;
};

export function ClienteLoginProvider({ children }: ClienteLoginProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { dictionary } = useI18n();
  const { auth } = dictionary;

  // El aviso de error de favoritos sale en el idioma activo
  useEffect(() => {
    setFavoriteSaveErrorMessage(dictionary.favorites.saveError);
  }, [dictionary.favorites.saveError]);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<AuthPanelMode>("login");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [registerForm, setRegisterForm] = useState({
    email: "",
    password: "",
    nombre: "",
    apellidos: "",
    telefono: "",
    provincia: "",
  });
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  // El backend no dice qué campo falla, así que se marcan ambos cuando las credenciales son incorrectas
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { formRef: loginRef, complete: loginComplete } = useFormComplete();
  const { formRef: registerRef, complete: registerComplete } = useFormComplete();

  const openLogin = useCallback(() => {
    setMode("login");
    setError(null);
    setLoginError(null);
    setIsOpen(true);
  }, []);

  const openRegister = useCallback(() => {
    setMode("register");
    setError(null);
    setLoginError(null);
    setIsOpen(true);
  }, []);

  const closeLogin = useCallback(() => {
    setIsOpen(false);
    setError(null);
    setLoginError(null);
    setMode("login");
    clearPendingFavoriteBufeteId();
    if (pathname === "/cliente" || pathname === "/cliente/registro") {
      router.replace("/");
    }
  }, [pathname, router]);

  const switchMode = useCallback((next: AuthPanelMode) => {
    setError(null);
    setLoginError(null);
    setMode(next);
  }, []);

  useEffect(() => {
    const token = getClienteToken();

    if (pathname === "/cliente/registro") {
      if (token) {
        router.replace("/");
        return;
      }
      setMode("register");
      setIsOpen(true);
      return;
    }

    if (pathname === "/cliente") {
      if (token) {
        router.replace("/");
        return;
      }
      setMode("login");
      setIsOpen(true);
    }
  }, [pathname, router]);

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLogin();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closeLogin]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoginError(null);
    setLoading(true);
    try {
      const { data, ok, status } = await apiFetch<AuthToken>(API_PATHS.auth.loginCliente, {
        method: "POST",
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      if (!ok || !data?.access_token) {
        // Solo las credenciales incorrectas (401) van a los campos; el resto, al aviso general
        (status === 401 ? setLoginError : setError)(getErrorMessage(data, auth.loginFailed));
        return;
      }
      setClienteToken(data.access_token);
      setIsOpen(false);
      finishClienteAuth(pathname, router);
    } catch {
      setError(auth.noConnection);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data, ok } = await apiFetch<AuthToken>(API_PATHS.auth.registerCliente, {
        method: "POST",
        body: JSON.stringify(registerForm),
      });
      if (!ok || !data?.access_token) {
        setError(localizeApiError(getErrorMessage(data, auth.registerFailed), dictionary.fieldErrors));
        return;
      }
      setClienteToken(data.access_token);
      setIsOpen(false);
      finishClienteAuth(pathname, router);
    } catch {
      setError(auth.noConnection);
    } finally {
      setLoading(false);
    }
  };

  const fieldLabels: Record<(typeof registerFields)[number], string> = {
    nombre: auth.firstName,
    apellidos: auth.lastName,
    email: auth.email,
    telefono: auth.phone,
    provincia: auth.province,
  };

  const inputClass =
    "min-h-12 w-full rounded-2xl border border-outline-variant bg-surface-container-lowest px-4 text-body-md text-on-surface outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/15";
  const registerEmailError = error && findApiErrorField(error) === "email" ? error : null;

  const loginPanel = (
    <div className="flex flex-col items-center px-0.5">
      <form ref={loginRef} onSubmit={handleLogin} className="flex w-full flex-col gap-5" noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor="cliente-modal-email" className="text-body-md font-semibold text-on-surface">
            {auth.email}
          </label>
          <input
            id="cliente-modal-email"
            type="email"
            required
            autoComplete="email"
            value={loginEmail}
            onChange={(e) => {
              setLoginEmail(e.target.value);
              setLoginError(null);
            }}
            aria-describedby={loginError ? "cliente-modal-login-error" : undefined}
            className={inputClass}
          />
          <FieldError error={loginError} hideMessage />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="cliente-modal-password" className="text-body-md font-semibold text-on-surface">
            {auth.password}
          </label>
          <div className="relative">
            <input
              id="cliente-modal-password"
              type={showLoginPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="current-password"
              value={loginPassword}
              onChange={(e) => {
                setLoginPassword(e.target.value);
                setLoginError(null);
              }}
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowLoginPassword((v) => !v)}
              className="absolute right-3 top-1/2 flex min-h-8 min-w-8 -translate-y-1/2 items-center justify-center rounded-lg text-on-surface-variant"
              aria-label={showLoginPassword ? auth.hidePassword : auth.showPassword}
            >
              <MaterialIcon name={showLoginPassword ? "visibility_off" : "visibility"} />
            </button>
          </div>
          <FieldError error={loginError} id="cliente-modal-login-error" />
          {error && mode === "login" ? (
            <p role="alert" className="text-xs text-error">
              {error}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          className="text-left text-body-md font-semibold text-on-surface hover:underline"
        >
          {auth.forgotPassword}
        </button>

        <button
          type="submit"
          disabled={(loading && mode === "login") || !loginComplete}
          className="min-h-12 w-full rounded-full bg-primary-container px-6 py-3 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading && mode === "login" ? auth.signingIn : auth.signIn}
        </button>
      </form>

      <p className="mt-8 text-center text-body-md text-on-surface-variant">
        {auth.noAccount}
        <button
          type="button"
          onClick={() => switchMode("register")}
          className="font-semibold text-on-surface hover:underline"
        >
          {auth.register}
        </button>
      </p>
    </div>
  );

  const registerPanel = (
    <div className="flex flex-col px-0.5">
      <form ref={registerRef} onSubmit={handleRegister} className="flex flex-col gap-2.5 sm:gap-3" noValidate>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
          <AuthFloatingField
            id="cliente-reg-nombre"
            label={fieldLabels.nombre}
            value={registerForm.nombre}
            onChange={(value) => setRegisterForm({ ...registerForm, nombre: value })}
            autoComplete="given-name"
            required
            minLength={2}
          />
          <AuthFloatingField
            id="cliente-reg-apellidos"
            label={fieldLabels.apellidos}
            value={registerForm.apellidos}
            onChange={(value) => setRegisterForm({ ...registerForm, apellidos: value })}
            autoComplete="family-name"
            required
            minLength={2}
          />
        </div>

        <AuthFloatingField
          id="cliente-reg-email"
          label={fieldLabels.email}
          type="email"
          value={registerForm.email}
          onChange={(value) => setRegisterForm({ ...registerForm, email: value })}
          autoComplete="email"
          trailingIcon="mail"
          error={registerEmailError}
          required
        />

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
          <AuthFloatingField
            id="cliente-reg-telefono"
            label={fieldLabels.telefono}
            type="text"
            value={registerForm.telefono}
            onChange={(value) => setRegisterForm({ ...registerForm, telefono: value })}
            autoComplete="tel"
          />
          <div className="relative min-w-0 pt-3.5">
            <label htmlFor="cliente-reg-provincia" className="absolute left-3 top-3.5 z-10 -translate-y-1/2 bg-surface-container-lowest px-1 text-body-sm text-on-surface-variant">
              {fieldLabels.provincia}
            </label>
            <ProvinceSelect
              id="cliente-reg-provincia"
              value={registerForm.provincia}
              onChange={(value) => setRegisterForm((current) => ({ ...current, provincia: value }))}
              className="min-h-12 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 text-body-md text-on-surface outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/15"
            />
          </div>
        </div>

        <AuthFloatingField
          id="cliente-reg-password"
          label={auth.password}
          type="password"
          value={registerForm.password}
          onChange={(value) => setRegisterForm({ ...registerForm, password: value })}
          autoComplete="new-password"
          minLength={8}
          showPasswordToggle
          passwordVisible={showRegisterPassword}
          onTogglePassword={() => setShowRegisterPassword((v) => !v)}
          required
        />

        {error && !registerEmailError && mode === "register" ? (
          <p role="alert" className="rounded-xl bg-error-container px-3 py-2 text-body-sm text-on-error-container">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={(loading && mode === "register") || !registerComplete}
          className="mt-1 min-h-11 w-full rounded-full bg-primary-container px-6 py-2.5 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50 sm:min-h-12 sm:py-3"
        >
          {loading && mode === "register" ? auth.creatingAccount : auth.registerMe}
        </button>

        <p className="pt-1 text-center text-body-sm text-on-surface-variant">
          {auth.alreadyHaveAccount}{" "}
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="font-semibold text-on-surface hover:underline"
          >
            {auth.signIn}
          </button>
        </p>
      </form>
    </div>
  );

  return (
    <ClienteLoginContext.Provider value={{ openLogin, openRegister, closeLogin, isOpen }}>
      {children}

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            key="cliente-login-overlay"
            className="fixed inset-0 z-100 flex items-end justify-center p-0 sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
              aria-label={auth.closeLogin}
              onClick={closeLogin}
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="cliente-login-title"
              className={`relative z-10 flex w-full flex-col overflow-hidden rounded-t-3xl bg-surface-container-lowest shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:rounded-3xl ${
                mode === "register"
                  ? "max-h-[min(94dvh,640px)] max-w-lg sm:max-h-[92dvh]"
                  : "max-h-[min(92dvh,780px)] max-w-md sm:max-h-[90dvh]"
              }`}
              initial={{ opacity: 0, y: 48, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 32, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <PopupHeader
                title={mode === "register" ? auth.clientRegisterTitle : auth.clientLoginWelcome}
                titleId="cliente-login-title"
                onClose={closeLogin}
                closeLabel={auth.closeLogin}
              />

              <div
                className={`px-6 pt-5 sm:px-8 ${
                  mode === "register"
                    ? "overflow-y-auto pb-6 sm:overflow-hidden sm:pb-7"
                    : "overflow-y-auto pb-8 sm:pb-10"
                }`}
              >
                <div className="mb-5 flex flex-col items-center px-0.5 sm:mb-6">
                  <Image
                    src={ASOLEG_LOGO_URL}
                    alt="ASOLEG"
                    width={48}
                    height={48}
                    className="h-12 w-12 object-contain"
                  />
                </div>

                <AuthSlidePanels
                  mode={mode}
                  loginPanel={loginPanel}
                  registerPanel={registerPanel}
                />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </ClienteLoginContext.Provider>
  );
}
