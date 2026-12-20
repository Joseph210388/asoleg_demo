"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FirmCard } from "@/features/profesional/despacho/FirmCard";
import { FirmContactCard } from "@/features/profesional/despacho/FirmContactCard";
import { toForm, toPayload, type FirmForm } from "@/features/profesional/despacho/firm-form";
import { FirmIdentitySection } from "@/features/profesional/despacho/FirmIdentitySection";
import { FirmInfoSection } from "@/features/profesional/despacho/FirmInfoSection";
import { FirmActiveSwitch } from "@/features/profesional/despacho/FirmActiveSwitch";
import { FirmDeleteButton } from "@/features/profesional/despacho/FirmDeleteButton";
import { FirmMemberView } from "@/features/profesional/despacho/FirmMemberView";
import { FirmTeamCard } from "@/features/profesional/despacho/FirmTeamCard";
import { PROFESIONAL_FIRM_HREF } from "@/features/profesional/layout/profesional-panel-sections";
import { profesionalPanelService, type ProfesionalFirmDetail } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { isSameData } from "@/lib/is-same-data";
import { toastService } from "@/lib/toast.service";
import { useFormComplete } from "@/lib/use-form-complete";

/** Ficha de un despacho: imagen, ubicación, datos públicos y equipo. */
export function FirmEditorContent() {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const firmId = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const [detail, setDetail] = useState<ProfesionalFirmDetail | null>(null);
  const [form, setForm] = useState<FirmForm | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const { formRef, complete } = useFormComplete();

  useEffect(() => {
    let active = true;
    profesionalPanelService
      .getDespacho(firmId, locale)
      .then((data) => {
        if (!active) return;
        setDetail(data);
        setForm(toForm(data));
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [firmId, locale]);

  const change = (changes: Partial<FirmForm>) => setForm((current) => (current ? { ...current, ...changes } : current));

  // Cambiar el equipo altera las especialidades disponibles; el resto de lo escrito se conserva
  const changeTeam = (updated: ProfesionalFirmDetail) => {
    setDetail(updated);
    change({ categoriaIds: toForm(updated).categoriaIds });
  };

  // Quien no lo gestiona ni lo fundó no ve el formulario, sino la ficha de lectura
  const isGuest = detail !== null && !detail.canEdit && !detail.isOwner && !detail.isFounder;

  const changed = Boolean(form && detail && !isSameData(toPayload(form, detail), toPayload(toForm(detail), detail)));

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!form || !detail) return;
    setSaving(true);
    try {
      const updated = await profesionalPanelService.updateDespacho(firmId, toPayload(form, detail), locale);
      setDetail(updated);
      setForm(toForm(updated));
      toastService.success(t.firmSaved);
    } catch (reason) {
      toastService.error((reason as { status?: number }).status === 403 ? t.forbiddenEdit : t.genericError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={PROFESIONAL_FIRM_HREF} className="flex min-h-11 w-fit items-center gap-2 text-body-md text-on-surface-variant hover:text-on-surface">
          <MaterialIcon name="arrow_back" className="text-lg" />
          {t.backToFirms}
        </Link>
        {detail?.isOwner ? (
          <div className="flex flex-wrap items-center gap-4">
            {/* Solo cambia el estado: lo escrito en el formulario se conserva */}
            <FirmActiveSwitch firm={detail} onToggled={(active) => setDetail({ ...detail, deactivated: !active })} />
            <FirmDeleteButton firm={detail} onDeleted={() => router.replace(PROFESIONAL_FIRM_HREF)} />
          </div>
        ) : null}
      </div>

      {failed ? <p role="alert" className="text-body-md text-error">{t.notFound}</p> : null}
      {!failed && !detail ? <p className="text-body-md text-on-surface-variant">{t.loading}</p> : null}

      {detail && isGuest ? <FirmMemberView firm={detail} onChange={changeTeam} onLeft={() => router.replace(PROFESIONAL_FIRM_HREF)} /> : null}

      {detail && form && !isGuest ? (
        <>
          {!detail.canEdit ? (
            <p className="flex items-center gap-2 rounded-lg bg-surface-container px-4 py-3 text-body-md text-on-surface-variant">
              <MaterialIcon name="lock" className="text-primary" />
              {t.readOnlyNotice}
            </p>
          ) : null}

          <div className="grid grid-cols-1 items-start gap-6 2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <form ref={formRef} onSubmit={save} className="flex min-w-0 flex-col gap-6">
            <FirmCard title={t.infoTitle}>
              <div className="flex flex-col gap-6 border-t border-outline-variant/60 pt-4">
                <FirmIdentitySection firm={detail} onChange={setDetail} />
                <FirmInfoSection form={form} categories={detail.categories} options={detail.specialtyOptions} canEdit={detail.canEdit && !saving} onChange={change} />
              </div>
            </FirmCard>
            {/* Aísla los z-index del mapa para que no tape la barra de guardar */}
            <div className="isolate">
              <FirmContactCard form={form} canEdit={detail.canEdit} saving={saving} onChange={change} />
            </div>
            {detail.canEdit ? (
              <div className={`flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end ${changed ? "sticky bottom-0 z-10 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-3 shadow-sm" : ""}`}>
                {changed ? (
                  <p role="status" className={`text-body-md sm:mr-auto ${complete ? "text-on-surface-variant" : "text-error"}`}>
                    {complete ? t.unsavedChanges : t.unsavedIncomplete}
                  </p>
                ) : null}
                <button type="submit" disabled={saving || !changed || !complete} className="min-h-12 w-full rounded-md bg-primary-container px-6 text-body-md font-semibold text-on-primary disabled:opacity-60 sm:w-auto">
                  {saving ? t.saving : t.saveChanges}
                </button>
              </div>
            ) : null}
          </form>

          <FirmTeamCard firm={detail} onChange={changeTeam} onLeft={() => router.replace(PROFESIONAL_FIRM_HREF)} />
          </div>
        </>
      ) : null}
    </>
  );
}
