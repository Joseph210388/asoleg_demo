"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { FichaDialog, fichaButtonClass } from "@/features/admin/shared/FichaDialog";
import { FirmContactFields } from "@/features/profesional/despacho/FirmContactFields";
import { emptyForm, toCreatePayload, type FirmForm } from "@/features/profesional/despacho/firm-form";
import { FirmInfoSection } from "@/features/profesional/despacho/FirmInfoSection";
import { useCookieConsent } from "@/features/legal/CookieConsentProvider";
import { PROFESIONAL_FIRM_HREF } from "@/features/profesional/layout/profesional-panel-sections";
import { ProfesionalApiError, profesionalPanelService, type ProfesionalCategory } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

const FORM_ID = "create-firm-form";

/** Alta de un despacho: datos generales y, debajo, contacto y ubicación, como en su ficha. */
export function CreateFirmDialog({ onClose }: { onClose: () => void }) {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const router = useRouter();
  const { hasThirdPartyConsent } = useCookieConsent();
  const [form, setForm] = useState<FirmForm>(emptyForm);
  const [options, setOptions] = useState<ProfesionalCategory[]>([]);
  const [saving, setSaving] = useState(false);

  const change = (changes: Partial<FirmForm>) => setForm((current) => ({ ...current, ...changes }));

  // El despacho nace con un solo abogado: puede anunciar sus especialidades, marcadas todas de entrada
  useEffect(() => {
    let active = true;
    profesionalPanelService
      .getEspecialidades(locale)
      .then((all) => {
        if (!active) return;
        const own = all.filter((category) => category.selected);
        setOptions(own);
        setForm((current) => ({ ...current, categoriaIds: own.map((category) => category.id) }));
      })
      .catch(() => active && toastService.error(dictionary.professional.genericError));
    return () => {
      active = false;
    };
  }, [locale, dictionary]);

  // Lo que falta para poder crear; el punto del mapa solo se puede exigir si el mapa se muestra
  const missing = [
    form.name.trim().length < 2 && t.firmName,
    !form.street.trim() && t.firmStreet,
    !form.province && t.province,
    !form.city && t.city,
    hasThirdPartyConsent && form.latitude === null && t.firmMapPoint,
  ].filter(Boolean);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (missing.length > 0) return;
    setSaving(true);
    try {
      const { id } = await profesionalPanelService.createDespacho(toCreatePayload(form));
      router.push(`${PROFESIONAL_FIRM_HREF}/${id}`);
    } catch (reason) {
      const full = reason instanceof ProfesionalApiError && reason.status === 409;
      toastService.error(full ? t.firmLimitReached : t.genericError);
      setSaving(false);
    }
  };

  return (
    <FichaDialog
      title={t.firmAdd}
      icon="apartment"
      subtitle={t.firmAddHint}
      large
      onClose={onClose}
      footer={
        <>
          <button type="submit" form={FORM_ID} disabled={saving || missing.length > 0} aria-describedby="create-firm-missing" className={`${fichaButtonClass} bg-primary-container text-on-primary disabled:cursor-not-allowed`}>
            {saving ? t.saving : t.firmCreate}
          </button>
          {/* Explica por qué el botón está apagado; en escritorio va a la izquierda */}
          <p id="create-firm-missing" role="status" className="self-center text-sm text-on-surface-variant sm:order-first sm:mr-auto">
            {missing.length > 0 ? t.firmMissing.replace("{fields}", missing.join(", ")) : null}
          </p>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={submit} className="flex min-w-0 flex-col gap-4 sm:col-span-2">
        <SectionTitle>{t.infoTitle}</SectionTitle>
        <FirmInfoSection form={form} categories={options.map((option) => option.name)} options={options} canEdit={!saving} onChange={change} />
        <div className="mt-2 flex flex-col gap-2 border-t border-outline-variant/60 pt-4">
          <SectionTitle>{t.contactTitle}</SectionTitle>
          <p className="text-body-md text-on-surface-variant">{t.firmMapRequired}</p>
        </div>
        <FirmContactFields form={form} canEdit saving={saving} onChange={change} />
      </form>
    </FichaDialog>
  );
}
