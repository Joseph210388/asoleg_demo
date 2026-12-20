"use client";

import { FieldError } from "@/components/ui/FieldError";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

type AuthFloatingFieldProps = {
  id: string;
  label: string;
  type?: "email" | "password" | "text";
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
  placeholder?: string;
  trailingIcon?: "mail" | "none";
  showPasswordToggle?: boolean;
  passwordVisible?: boolean;
  onTogglePassword?: () => void;
  /** Error del servidor o entre campos; los del propio campo salen solos */
  error?: string | null;
  /** Marca el campo sin repetir el mensaje, que ya sale bajo otro */
  hideError?: boolean;
  errorId?: string;
  /** Mensaje de otro campo que también describe a este */
  describedBy?: string;
};

const labelClassName =
  "pointer-events-none absolute left-3 top-0 z-10 -translate-y-1/2 bg-surface-container-lowest px-1 text-body-sm text-on-surface-variant transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-body-md peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:text-body-sm peer-focus:text-primary-container peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:text-body-sm peer-aria-invalid:text-error!";

/** Campo con etiqueta flotante (estilo split login). */
export function AuthFloatingField({
  id,
  label,
  type = "text",
  value,
  onChange,
  required,
  minLength,
  autoComplete,
  placeholder,
  trailingIcon = "none",
  showPasswordToggle,
  passwordVisible,
  onTogglePassword,
  error,
  hideError,
  errorId,
  describedBy,
}: AuthFloatingFieldProps) {
  const inputType =
    type === "password" && showPasswordToggle
      ? passwordVisible
        ? "text"
        : "password"
      : type;

  return (
    // Espacio superior para que la etiqueta flotante no se recorte en contenedores con overflow
    <div className="relative pt-3.5">
      <div className="relative">
        <input
          id={id}
          type={inputType}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          value={value}
          aria-describedby={describedBy}
          placeholder={placeholder ?? " "}
          onChange={(e) => onChange(e.target.value)}
          className="peer min-h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 pt-5 pb-2 text-body-md text-on-surface outline-none transition-colors placeholder:text-transparent focus:border-primary-container focus:ring-2 focus:ring-primary-container/15"
        />
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
        {trailingIcon === "mail" ? (
          <MaterialIcon
            name="mail"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xl text-on-surface-variant/60"
          />
        ) : null}
        {showPasswordToggle ? (
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute right-3 top-1/2 flex min-h-8 min-w-8 -translate-y-1/2 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
            aria-label={passwordVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            <MaterialIcon name={passwordVisible ? "visibility_off" : "visibility"} />
          </button>
        ) : null}
      </div>
      <FieldError error={error} hideMessage={hideError} id={errorId} />
    </div>
  );
}
