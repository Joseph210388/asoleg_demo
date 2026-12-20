"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { MultiSelectDropdown } from "@/components/ui/MultiSelectDropdown";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { IdentityCheck } from "@/features/admin/abogados/IdentityCheck";
import { replacesCheckedIdentity } from "@/features/admin/abogados/identity-change";
import { ModeratedAvatar } from "@/features/admin/shared/ModeratedAvatar";
import { BarAssociationSelect } from "@/features/identity/BarAssociationSelect";
import { formatBarLicense } from "@/features/identity/bar-license";
import { LawyerOfficeList, type LawyerOffice } from "@/features/admin/abogados/LawyerOfficeList";
import {
  FichaDialog,
  FichaField,
  fichaButtonClass,
  fichaInputClass,
  fichaLabelClass,
} from "@/features/admin/shared/FichaDialog";
import { FichaNotice } from "@/features/admin/shared/FichaNotice";
import { FichaTabPanel } from "@/features/admin/shared/FichaTabPanel";
import { FichaTabs } from "@/features/admin/shared/FichaTabs";
import { VerificationSwitch } from "@/features/admin/shared/VerificationSwitch";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { RegionFields } from "@/features/locations/RegionFields";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { FieldError } from "@/components/ui/FieldError";
import { findApiErrorField } from "@/lib/field-errors";
import { useI18n } from "@/i18n/I18nProvider";
import { isSameData } from "@/lib/is-same-data";
import { toastService } from "@/lib/toast.service";
import { useFormComplete } from "@/lib/use-form-complete";

type Ficha = {
  id: number;
  nombreCompleto: string;
  nombre: string | null;
  apellidos: string | null;
  colegio: string | null;
  dni: string | null;
  email: string;
  userId: number;
  fotoUrl: string | null;
  numColegiado: string | null;
  ciudad: string | null;
  provincia: string | null;
  verificado: boolean;
  categoriaIds: number[];
  descripcion: string | null;
  despachos: LawyerOffice[];
};

type Categoria = { id: number; nombre: string };

/** Lo que se busca en el censo: si cambia, la comprobación hecha ya no vale */
const CHECKED_FIELDS: (keyof Ficha)[] = ["nombre", "apellidos", "numColegiado", "colegio"];

type AbogadoFichaProps = {
  abogadoId: number;
  onClose: () => void;
  onDone: () => void;
  /** Para refrescar la foto de la tabla sin cerrar la ficha */
  onPhotoDeleted?: () => void;
};

const checkedIdentityOf = (ficha: Ficha, fullName: string) => ({
  fullName,
  barNumber: ficha.numColegiado,
  barAssociation: ficha.colegio,
});

/** Lo que se manda al guardar; también sirve para saber si se ha cambiado algo */
const toPayload = (ficha: Ficha) => ({
  nombre: ficha.nombre ?? "",
  apellidos: ficha.apellidos ?? "",
  ...(ficha.colegio ? { colegio: ficha.colegio } : {}),
  ...(ficha.dni ? { dni: ficha.dni } : {}),
  numColegiado: ficha.numColegiado ?? "",
  ciudad: ficha.ciudad ?? "",
  provincia: ficha.provincia ?? "",
  categoriaIds: ficha.categoriaIds,
});

/** Ficha editable de un abogado; si su cuenta está sin verificar, permite aprobarla. */
export function AbogadoFicha({ abogadoId, onClose, onDone, onPhotoDeleted }: AbogadoFichaProps) {
  const { dictionary, locale } = useI18n();
  const { table, lists, ficha: t } = dictionary.admin;
  const copy = lists.abogados;
  const [ficha, setFicha] = useState<Ficha | null>(null);
  // La ficha tal como llegó, para comparar
  const [saved, setSaved] = useState<Ficha | null>(null);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<"dni" | "numColegiado", string>>>({});
  const [tab, setTab] = useState("info");
  // El interruptor no aprueba al momento: se hace al guardar, con los datos que se ven
  const [approve, setApprove] = useState(false);
  const [identityConfirmed, setIdentityConfirmed] = useState(false);
  const { formRef, complete } = useFormComplete();

  useEffect(() => {
    let active = true;
    adminRequest<Ficha>(`/abogados/${abogadoId}/ficha`)
      // Las fichas antiguas solo tienen el nombre completo: se propone para que el admin lo separe
      .then((data) => {
        if (!active) return;
        const loaded = { ...data, nombre: data.nombre ?? data.nombreCompleto };
        setFicha(loaded);
        setSaved(loaded);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [abogadoId]);

  // Aparte de la ficha: cambiar de idioma no debe pisar lo que se está editando
  useEffect(() => {
    let active = true;
    adminRequest<Categoria[]>(`/categorias?lang=${locale}`)
      .then((data) => active && setCategories(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [locale]);

  // Cambiar lo que se buscó en el censo le quita la verificación al guardar: desde ese momento
  // la ficha se comporta como la de uno sin verificar, para poder comprobarle otra vez
  const losesVerification = Boolean(
    ficha?.verificado &&
      saved &&
      replacesCheckedIdentity(checkedIdentityOf(saved, saved.nombreCompleto), checkedIdentityOf(ficha, `${ficha.nombre ?? ""} ${ficha.apellidos ?? ""}`)),
  );
  const verified = Boolean(ficha?.verificado) && !losesVerification;
  const approving = approve && !verified;

  const update = (changes: Partial<Ficha>) => {
    // Solo se avisa si estaba marcada: tras la primera tecla ya no lo está y no se repite
    if (identityConfirmed && CHECKED_FIELDS.some((key) => key in changes)) {
      setIdentityConfirmed(false);
      toastService.error(t.identityResetToast);
    }
    setFicha((current) => (current ? { ...current, ...changes } : current));
  };

  const toggleCategory = (id: number) => {
    if (!ficha) return;
    const selected = ficha.categoriaIds.includes(id);
    update({ categoriaIds: selected ? ficha.categoriaIds.filter((item) => item !== id) : [...ficha.categoriaIds, id] });
  };

  // Aprobar guarda antes los cambios, para no verificar datos distintos de los que se ven
  const submit = async () => {
    if (!ficha) return;
    setBusy(true);
    setErrors({});
    try {
      await adminRequest(`/abogados/${ficha.id}`, "PATCH", toPayload(ficha));
      if (approving) {
        await adminRequest("/verificaciones", "POST", {
          tipoEntidad: "abogado",
          abogadoId: ficha.id,
          numColegiado: ficha.numColegiado ?? undefined,
          resultado: "ok",
          fuente: "panel",
          identidadConfirmada: identityConfirmed,
        });
      }
      toastService.success(approving ? copy.approvedToast : copy.savedToast);
      onDone();
    } catch (caught) {
      const message = (caught as Error).message || copy.updateError;
      const apiField = findApiErrorField(message);
      if (apiField === "dni" || apiField === "barNumber") {
        setErrors({ [apiField === "dni" ? "dni" : "numColegiado"]: message });
        // El campo está en Información y se puede haber guardado desde otra pestaña
        setTab("info");
      } else {
        toastService.error(message);
      }
    } finally {
      setBusy(false);
    }
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    void submit();
  };

  const textField = (label: string, key: "nombre" | "apellidos" | "dni" | "numColegiado") => (
    <label className={fichaLabelClass}>
      {label}
      <input
        className={fichaInputClass}
        value={ficha?.[key] ?? ""}
        onChange={(event) => update({ [key]: event.target.value })}
        required={key === "nombre" || key === "apellidos" || approving}
        minLength={key === "nombre" || key === "apellidos" ? 2 : undefined}
      />
      <FieldError error={key === "dni" || key === "numColegiado" ? errors[key] : null} />
    </label>
  );

  const changed = approving || Boolean(ficha && saved && !isSameData(toPayload(ficha), toPayload(saved)));

  const footer = ficha ? (
    <>
      <button type="submit" form="ficha-abogado" disabled={busy || !changed || !complete || (approving && !identityConfirmed)} className={`${fichaButtonClass} bg-primary-container text-on-primary disabled:opacity-50`}>
        {t.saveChanges}
      </button>
    </>
  ) : null;

  // La cabecera enseña lo que hay guardado, no lo que quedará
  const savedVerified = Boolean(ficha?.verificado);
  // Lo que exige el formulario para verificar, para nombrarlo desde la otra pestaña
  const missingFields = ficha
    ? [
        { label: t.firstName, filled: (ficha.nombre ?? "").length >= 2 },
        { label: t.lastName, filled: (ficha.apellidos ?? "").length >= 2 },
        { label: t.nationalId, filled: Boolean(ficha.dni) },
        { label: t.barAssociation, filled: Boolean(ficha.colegio) },
        { label: table.colegiado, filled: Boolean(ficha.numColegiado) },
      ].filter((field) => !field.filled)
    : [];
  const missingText = missingFields.length
    ? t.identityMissingFields.replace("{fields}", missingFields.map((field) => field.label).join(", "))
    : t.identityInvalidFields;

  return (
    <FichaDialog
      title={copy.profileTitle}
      large
      toolbar={
        <FichaTabs
          items={[
            { id: "info", label: t.tabInfo, icon: "info" },
            { id: "office", label: t.tabOffices, icon: "apartment" },
            { id: "verification", label: t.tabVerification, icon: "verified_user" },
          ]}
          current={tab}
          onChange={setTab}
        />
      }
      onClose={onClose}
      footer={footer}
      subtitle={
        ficha ? (
          <>
            {ficha.nombreCompleto}
            {ficha.numColegiado ? (
              <span className="text-secondary-container"> · {formatBarLicense(ficha.colegio, ficha.numColegiado)}</span>
            ) : null}
          </>
        ) : null
      }
      badge={
        ficha ? (
          <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-label-caps uppercase ${savedVerified ? verifiedToneClass : "bg-white/15 text-on-primary"}`}>
            <MaterialIcon name={savedVerified ? "verified" : "schedule"} className="text-sm" />
            {savedVerified ? t.memberVerified : t.statusUnverified}
          </span>
        ) : null
      }
    >
      {!ficha ? (
        <p className={`text-body-md sm:col-span-2 ${failed ? "text-error" : "text-on-surface-variant"}`}>
          {failed ? copy.loadError : table.loading}
        </p>
      ) : (
        <form ref={formRef} id="ficha-abogado" onSubmit={save} className="contents">
          {tab === "office" ? <LawyerOfficeList offices={ficha.despachos} /> : null}
          <FichaTabPanel active={tab === "verification"}>
            <IdentityCheck
              firstName={ficha.nombre}
              lastName={ficha.apellidos}
              barNumber={ficha.numColegiado}
              barAssociation={ficha.colegio}
              confirmation={verified ? undefined : { checked: identityConfirmed, onChange: setIdentityConfirmed }}
            />
            {!verified && identityConfirmed && !approve ? (
              <FichaNotice text={t.identityReadyHint} action={t.goToInfo} onAction={() => setTab("info")} />
            ) : null}
            {identityConfirmed && approving && !complete ? (
              <FichaNotice text={missingText} action={t.goToInfo} onAction={() => setTab("info")} />
            ) : null}
          </FichaTabPanel>
          <FichaTabPanel active={tab === "info"}>
            <ModeratedAvatar
              name={ficha.nombreCompleto}
              userId={ficha.userId}
              photoUrl={ficha.fotoUrl}
              onDeleted={() => {
                update({ fotoUrl: null });
                onPhotoDeleted?.();
              }}
            />
            {textField(t.firstName, "nombre")}
            {textField(t.lastName, "apellidos")}
            {textField(t.nationalId, "dni")}
            <FichaField label={table.email} value={ficha.email} />
            <label className={fichaLabelClass}>
              {t.barAssociation}
              <BarAssociationSelect
                className={fichaInputClass}
                required={approving}
                value={ficha.colegio ?? ""}
                placeholder={t.barAssociationEmpty}
                onChange={(event) => update({ colegio: event.target.value })}
              />
              <FieldError />
            </label>
            {textField(table.colegiado, "numColegiado")}
            <RegionFields
              province={ficha.provincia ?? ""}
              town={ficha.ciudad ?? ""}
              onChange={(next) => update({ provincia: next.province, ciudad: next.town })}
              provinceLabel={copy.province}
              townLabel={table.city}
              fieldClass={fichaInputClass}
              labelClass={fichaLabelClass}
            />

            <VerificationSwitch
              saved={verified}
              checked={verified || approve}
              reversible={false}
              disabled={busy}
              onChange={setApprove}
              verifiedHint={t.verifiedHint}
              unverifiedHint={t.unverifiedHint}
            />

            {approving && !identityConfirmed ? (
              <FichaNotice text={t.identityRequiredToVerify} action={t.goToVerification} onAction={() => setTab("verification")} />
            ) : null}
            {losesVerification && !approving ? (
              <FichaNotice text={t.identityWillRevoke} action={t.goToVerification} onAction={() => setTab("verification")} />
            ) : null}

            <fieldset className="border-t border-outline-variant/60 pt-4 sm:col-span-2">
              <legend className="sr-only">{table.specialty}</legend>
              <SectionTitle>{t.specialtiesTitle}</SectionTitle>
              <p className="mt-1 text-body-md text-on-surface-variant">{t.specialtiesHint}</p>
              <div className="mt-3">
                <MultiSelectDropdown
                  label={t.specialtiesTitle}
                  placeholder={t.specialtiesEmpty}
                  options={categories.map((category) => ({ id: category.id, label: category.nombre }))}
                  selected={ficha.categoriaIds}
                  onToggle={toggleCategory}
                />
              </div>
            </fieldset>
            <FichaField label={copy.practice} value={ficha.descripcion} wide />
          </FichaTabPanel>
        </form>
      )}
    </FichaDialog>
  );
}
