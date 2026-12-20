"use client";

import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { RegionFields } from "@/features/locations/RegionFields";
import { INPUT_CLASS } from "@/lib/constants";
import { BarAssociationSelect } from "@/features/identity/BarAssociationSelect";
import { useI18n } from "@/i18n/I18nProvider";
import { FieldError } from "@/components/ui/FieldError";
import { findApiErrorField } from "@/lib/field-errors";
import { useFormComplete } from "@/lib/use-form-complete";

export const LAWYER_APPLICATION_DRAFT_KEY = "asoleg-lawyer-verification-draft";

export type LawyerApplicationValues = {
  nombre: string;
  apellidos: string;
  email: string;
  colegio: string;
  numColegiado: string;
  dni: string;
  categoriaId: string;
  practica: string;
  provincia: string;
  ciudad: string;
};

type CategoriaOption = {
  id: number;
  nombre: string;
};

type LawyerApplicationFormProps = {
  /** Campos extra debajo del formulario (p. ej. contraseña en alta profesional). */
  footer?: React.ReactNode;
  submitLabel?: string;
  initialValues?: Partial<LawyerApplicationValues>;
  onSubmit: (values: LawyerApplicationValues) => void;
  loading?: boolean;
  error?: string | null;
};

function emptyValues(): LawyerApplicationValues {
  return {
    nombre: "",
    apellidos: "",
    email: "",
    colegio: "",
    numColegiado: "",
    dni: "",
    categoriaId: "",
    practica: "",
    provincia: "",
    ciudad: "",
  };
}

/** Formulario de solicitud de alta profesional (Eres abogado + /profesional/registro). */
export function LawyerApplicationForm({
  footer,
  submitLabel,
  initialValues,
  onSubmit,
  loading = false,
  error = null,
}: LawyerApplicationFormProps) {
  const { locale, dictionary } = useI18n();
  const { form } = dictionary.lawyers.verification;
  const [categories, setCategories] = useState<CategoriaOption[]>([]);
  const [values, setValues] = useState<LawyerApplicationValues>(() => ({
    ...emptyValues(),
    ...initialValues,
  }));
  const [regionError, setRegionError] = useState<string | null>(null);
  // Si el rechazo del servidor es de un campo, sale bajo ese campo y no en el aviso general
  const apiField = error ? findApiErrorField(error) : null;
  const fieldErrors = {
    email: apiField === "email" ? error : null,
    barNumber: apiField === "barNumber" ? error : null,
    dni: apiField === "dni" ? error : null,
  };
  const generalError = Object.values(fieldErrors).some(Boolean) ? null : error;
  const { formRef, complete } = useFormComplete();

  useEffect(() => {
    if (!initialValues) return;
    setValues((prev) => ({ ...prev, ...initialValues }));
  }, [initialValues]);

  useEffect(() => {
    const base = getPublicApiBase();
    if (!base) return;
    void (async () => {
      try {
        const res = await fetch(`${base}/categorias?lang=${locale}`);
        if (!res.ok) return;
        const data = (await res.json()) as CategoriaOption[];
        setCategories(data);
      } catch {
        // El formulario sigue usable sin el listado de especialidades
      }
    })();
  }, [locale]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!values.provincia.trim() || !values.ciudad.trim()) {
      setRegionError(form.regionRequired);
      return;
    }
    setRegionError(null);
    onSubmit(values);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="lawyer-nombre"
            className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant"
          >
            {form.firstName}
          </label>
          <input
            id="lawyer-nombre"
            required
            minLength={2}
            value={values.nombre}
            onChange={(e) => setValues({ ...values, nombre: e.target.value })}
            placeholder={form.firstNamePlaceholder}
            className={INPUT_CLASS}
          />
          <FieldError />
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="lawyer-apellidos"
            className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant"
          >
            {form.lastName}
          </label>
          <input
            id="lawyer-apellidos"
            required
            minLength={2}
            value={values.apellidos}
            onChange={(e) => setValues({ ...values, apellidos: e.target.value })}
            placeholder={form.lastNamePlaceholder}
            className={INPUT_CLASS}
          />
          <FieldError />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="lawyer-email"
          className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant"
        >
          {form.email}
        </label>
        <input
          id="lawyer-email"
          type="email"
          required
          value={values.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
          placeholder={form.emailPlaceholder}
          className={INPUT_CLASS}
        />
        <FieldError error={fieldErrors.email} />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="lawyer-colegio"
          className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant"
        >
          {form.barAssociation}
        </label>
        <BarAssociationSelect
          id="lawyer-colegio"
          required
          value={values.colegio}
          onChange={(e) => setValues({ ...values, colegio: e.target.value })}
          placeholder={form.barAssociationPlaceholder}
          className={INPUT_CLASS}
        />
        <FieldError />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="lawyer-colegiado"
          className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant"
        >
          {form.barNumber}
        </label>
        <input
          id="lawyer-colegiado"
          required
          minLength={2}
          value={values.numColegiado}
          onChange={(e) => setValues({ ...values, numColegiado: e.target.value })}
          placeholder={form.barNumberPlaceholder}
          className={INPUT_CLASS}
        />
        <FieldError error={fieldErrors.barNumber} />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="lawyer-dni"
          className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant"
        >
          {form.nationalId}
        </label>
        <input
          id="lawyer-dni"
          required
          autoComplete="off"
          maxLength={12}
          value={values.dni}
          onChange={(e) => setValues({ ...values, dni: e.target.value.toUpperCase() })}
          placeholder={form.nationalIdPlaceholder}
          aria-describedby="lawyer-dni-hint"
          className={INPUT_CLASS}
        />
        <FieldError error={fieldErrors.dni} />
        <p id="lawyer-dni-hint" className="text-sm text-on-surface-variant">
          {form.nationalIdHint}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <RegionFields
            province={values.provincia}
            town={values.ciudad}
            onChange={(next) => {
              setRegionError(null);
              setValues((prev) => ({ ...prev, provincia: next.province, ciudad: next.town }));
            }}
            provinceLabel={form.province}
            townLabel={form.city}
            fieldClass={INPUT_CLASS}
            labelClass="flex flex-col gap-2 font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant"
            provinceError={values.provincia.trim() ? null : regionError}
            townError={values.ciudad.trim() ? null : regionError}
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="lawyer-especialidad"
          className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant"
        >
          {form.specialty}
        </label>
        <select
          id="lawyer-especialidad"
          required
          value={values.categoriaId}
          onChange={(e) => setValues({ ...values, categoriaId: e.target.value })}
          className={INPUT_CLASS}
        >
          <option value="">{form.specialtyPlaceholder}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre}
            </option>
          ))}
        </select>
        <FieldError />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="lawyer-practica"
          className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant"
        >
          {form.practice}
        </label>
        <textarea
          id="lawyer-practica"
          rows={4}
          value={values.practica}
          onChange={(e) => setValues({ ...values, practica: e.target.value })}
          placeholder={form.practicePlaceholder}
          className={`${INPUT_CLASS} min-h-28 resize-y py-3`}
        />
      </div>

      {footer}

      {generalError ? (
        <p
          role="alert"
          className="rounded-xl bg-error-container px-3 py-2 text-body-md text-on-error-container"
        >
          {generalError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading || !complete}
        aria-describedby="lawyer-required-hint"
        className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-6 py-3 font-label-caps text-label-caps uppercase tracking-wide text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {submitLabel ?? form.submit}
        <MaterialIcon name="send" className="text-lg" />
      </button>

      {/* Un botón apagado sin explicación desconcierta */}
      <p id="lawyer-required-hint" role="status" className="text-center text-sm text-on-surface-variant">
        {complete ? null : form.requiredHint}
      </p>
    </form>
  );
}

export function readLawyerApplicationDraft(): Partial<LawyerApplicationValues> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(LAWYER_APPLICATION_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<LawyerApplicationValues>;
  } catch {
    return null;
  }
}

export function saveLawyerApplicationDraft(values: LawyerApplicationValues) {
  sessionStorage.setItem(LAWYER_APPLICATION_DRAFT_KEY, JSON.stringify(values));
}
