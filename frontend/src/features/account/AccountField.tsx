import { FieldError } from "@/components/ui/FieldError";

type AccountFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  className: string;
  type?: string;
  minLength?: number;
  autoFocus?: boolean;
  error?: string | null;
};

/** Campo obligatorio de los formularios de correo y contraseña. */
export function AccountField({ label, value, onChange, autoComplete, className, type = "password", minLength, autoFocus, error }: AccountFieldProps) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-body-md font-medium text-on-surface-variant">{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} required autoFocus={autoFocus} minLength={minLength} autoComplete={autoComplete} className={className} />
      <FieldError error={error} />
    </label>
  );
}
