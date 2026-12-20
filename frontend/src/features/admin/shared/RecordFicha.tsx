"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  FichaDialog,
  FichaField,
  fichaButtonClass,
  fichaInputClass,
  fichaLabelClass,
} from "@/features/admin/shared/FichaDialog";
import { FichaTabs, type FichaTabItem } from "@/features/admin/shared/FichaTabs";
import { VerificationSwitch } from "@/features/admin/shared/VerificationSwitch";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { FieldError } from "@/components/ui/FieldError";
import { findApiErrorField } from "@/lib/field-errors";
import { ProvinceSelect } from "@/features/locations/ProvinceSelect";
import { TownSelect } from "@/features/locations/TownSelect";
import { useI18n } from "@/i18n/I18nProvider";
import { isSameData } from "@/lib/is-same-data";
import { toastService } from "@/lib/toast.service";
import { useFormComplete } from "@/lib/use-form-complete";

/** Las listas (p. ej. los abogados de un despacho) solo se consultan, no son campos */
export type RecordValues = Record<string, string | number | boolean | null | Record<string, unknown>[]>;

export type RecordField = {
  key: string;
  label: string;
  /** readonly: se consulta pero no se cambia */
  type?: "text" | "email" | "url" | "tel" | "textarea" | "select" | "province" | "town" | "readonly" | "custom";
  /** Para "custom": el control que edita el valor */
  render?: (value: string, onChange: (value: string) => void) => ReactNode;
  /** Para "town": campo que guarda su provincia; para "province": población que se vacía al cambiarla */
  linkedKey?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  wide?: boolean;
  /** Texto de un dato de solo lectura, si no vale el valor tal cual */
  format?: (value: RecordValues[string]) => ReactNode;
};

/** Refleja un cambio que ya se ha guardado aparte, como borrar una foto */
export type PatchRecord = (changes: RecordValues) => void;

export type RecordTab = FichaTabItem & {
  /** Campos de `fields` que se ven en esta pestaña */
  fields?: string[];
  /** Contenido propio, antes de los campos o a su lado */
  before?: (values: RecordValues, patch: PatchRecord) => ReactNode;
  aside?: (values: RecordValues) => ReactNode;
};

type RecordFichaProps = {
  title: string;
  /** Ruta del registro en el API; la ficha se lee en `${path}/ficha` y se guarda con PATCH en `path` */
  path: string;
  fields: RecordField[];
  icon?: string;
  /** Subtítulo y etiqueta de la cabecera, según el registro */
  heading?: (values: RecordValues) => { subtitle?: ReactNode; badge?: ReactNode };
  /** Bloque destacado antes de los campos */
  intro?: (values: RecordValues, patch: PatchRecord) => ReactNode;
  /** Reparte la ficha en pestañas y la ensancha */
  tabs?: RecordTab[];
  loadError: string;
  saveError: string;
  onClose: () => void;
  onSaved: () => void;
  /** Interruptor para verificar el registro o quitarle la verificación; va al final de la primera pestaña */
  verification?: {
    isVerified: (values: RecordValues) => boolean;
    /** Motivo por el que este registro no se puede verificar; null si se puede */
    lockedReason?: (values: RecordValues) => string | null;
    run: (verified: boolean) => Promise<unknown>;
    doneMessage: (verified: boolean) => string;
    verifiedHint: string;
    unverifiedHint: string;
  };
};

/** Ficha editable común: cada pantalla solo dice qué campos tiene su registro. */
export function RecordFicha({ title, path, fields, loadError, saveError, onClose, onSaved, verification, icon, heading, intro, tabs }: RecordFichaProps) {
  const { dictionary } = useI18n();
  const { table, ficha: t } = dictionary.admin;
  const [values, setValues] = useState<RecordValues | null>(null);
  // La ficha tal como llegó, para comparar
  const [saved, setSaved] = useState<RecordValues | null>(null);
  // Lo elegido en el interruptor; null si no se ha tocado
  const [wanted, setWanted] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [tabId, setTabId] = useState(tabs?.[0]?.id ?? "");
  const tab = tabs?.find((item) => item.id === tabId);
  const { formRef, complete } = useFormComplete();

  useEffect(() => {
    let active = true;
    adminRequest<RecordValues>(`${path}/ficha`)
      .then((data) => {
        if (!active) return;
        setValues(data);
        setSaved(data);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [path]);

  // Solo viajan los campos editables: el API rechaza cualquier otro
  const toPayload = (data: RecordValues) =>
    Object.fromEntries(fields.filter((field) => field.type !== "readonly").map((field) => [field.key, data[field.key] ?? ""]));

  const isVerified = Boolean(values && verification?.isVerified(values));
  const verificationChanged = wanted !== null && wanted !== isVerified;
  const changed = verificationChanged || Boolean(values && saved && !isSameData(toPayload(values), toPayload(saved)));

  const submit = async () => {
    if (!values) return;
    setBusy(true);
    setEmailError(null);
    try {
      await adminRequest(path, "PATCH", toPayload(values));
      // La verificación va después de guardar, para no validar datos distintos de los que se ven
      if (verificationChanged) await verification?.run(wanted);
      toastService.success(verificationChanged && verification ? verification.doneMessage(wanted) : t.saved);
      onSaved();
    } catch (caught) {
      const message = (caught as Error).message || saveError;
      // Solo se lleva al campo si está a la vista; desde otra pestaña no se vería
      const shownKeys = tab?.fields ?? fields.map((field) => field.key);
      const emailShown = fields.some((field) => field.type === "email" && shownKeys.includes(field.key));
      if (emailShown && findApiErrorField(message) === "email") setEmailError(message);
      else toastService.error(message);
    } finally {
      setBusy(false);
    }
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    void submit();
  };

  const patch: PatchRecord = (changes) => {
    setValues((current) => (current ? { ...current, ...changes } : current));
    setSaved((current) => (current ? { ...current, ...changes } : current));
  };

  const renderField = (field: RecordField) => {
    const value = values?.[field.key] ?? null;
    if (field.type === "readonly") {
      return <FichaField key={field.key} label={field.label} value={field.format ? field.format(value) : String(value ?? "")} wide={field.wide} />;
    }
    if (field.type === "custom") {
      // div y no label: el control trae sus propios botones y casillas
      return (
        <div key={field.key} className={`${fichaLabelClass} min-w-0 ${field.wide ? "sm:col-span-2" : ""}`}>
          {field.label}
          {field.render?.(String(value ?? ""), (next) => setValues((current) => (current ? { ...current, [field.key]: next } : current)))}
        </div>
      );
    }
    const common = {
      className: fichaInputClass,
      value: String(value ?? ""),
      required: field.required,
      onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [field.key]: event.target.value })),
    };
    if (field.type === "province" || field.type === "town") {
      const set = (next: string) =>
        setValues((current) =>
          current && current[field.key] !== next
            ? { ...current, [field.key]: next, ...(field.type === "province" && field.linkedKey ? { [field.linkedKey]: "" } : {}) }
            : current,
        );
      const props = { id: `ficha-${field.key}`, value: String(value ?? ""), onChange: set, className: fichaInputClass, required: field.required };
      return (
        <div key={field.key} className={`${fichaLabelClass} min-w-0 ${field.wide ? "sm:col-span-2" : ""}`}>
          <label htmlFor={props.id}>{field.label}</label>
          {field.type === "province" ? <ProvinceSelect {...props} /> : <TownSelect {...props} province={String(values?.[field.linkedKey ?? ""] ?? "")} />}
        </div>
      );
    }
    return (
      <label key={field.key} className={`${fichaLabelClass} ${field.wide ? "sm:col-span-2" : ""}`}>
        {field.label}
        {field.type === "textarea" ? (
          <textarea {...common} rows={4} />
        ) : field.type === "select" ? (
          <select {...common}>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <input {...common} type={field.type ?? "text"} />
        )}
        <FieldError error={field.type === "email" ? emailError : null} />
      </label>
    );
  };

  // Solo se pinta la pestaña abierta; lo escrito en las demás sigue en `values`
  const tabContent = (current: RecordTab, data: RecordValues) => {
    const own = fields.filter((field) => current.fields?.includes(field.key));
    const inputs = own.map(renderField);
    return (
      <div className="contents" role="tabpanel">
        {current.before?.(data, patch)}
        {current.aside ? (
          // Sin items-start: lo de al lado (un mapa) puede aprovechar el alto de los campos
          <div className="grid grid-cols-1 gap-6 sm:col-span-2 lg:grid-cols-2">
            <div className="grid min-w-0 grid-cols-1 content-start gap-4 sm:grid-cols-2">{inputs}</div>
            <div className="flex min-w-0 flex-col">{current.aside(data)}</div>
          </div>
        ) : (
          inputs
        )}
      </div>
    );
  };

  const verificationField =
    values && verification ? (
      <VerificationSwitch
        saved={isVerified}
        checked={wanted ?? isVerified}
        disabled={busy}
        lockedReason={verification.lockedReason?.(values)}
        onChange={setWanted}
        verifiedHint={verification.verifiedHint}
        unverifiedHint={verification.unverifiedHint}
      />
    ) : null;

  return (
    <FichaDialog
      title={title}
      icon={icon}
      {...(values ? heading?.(values) : undefined)}
      onClose={onClose}
      large={Boolean(tabs)}
      toolbar={tabs ? <FichaTabs items={tabs} current={tabId} onChange={setTabId} /> : null}
      footer={
        values ? (
          <button type="submit" form="record-ficha" disabled={busy || !changed || !complete} className={`${fichaButtonClass} bg-primary-container text-on-primary`}>
            {t.saveChanges}
          </button>
        ) : null
      }
    >
      {!values ? (
        <p className={`text-body-md sm:col-span-2 ${failed ? "text-error" : "text-on-surface-variant"}`}>{failed ? loadError : table.loading}</p>
      ) : (
        <form ref={formRef} id="record-ficha" onSubmit={save} className="contents">
          {intro?.(values, patch)}
          {!tabs ? fields.map(renderField) : null}
          {tab ? tabContent(tab, values) : null}
          {!tabs || tab?.id === tabs[0].id ? verificationField : null}
        </form>
      )}
    </FichaDialog>
  );
}
