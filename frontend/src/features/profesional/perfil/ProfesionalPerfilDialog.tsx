"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PopupHeader } from "@/components/ui/PopupHeader";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { AvatarPicker } from "@/features/account/AvatarPicker";
import { popupFieldClass, popupLabelClass } from "@/features/account/popup-styles";
import { ReadOnlyField } from "@/features/account/ReadOnlyField";
import { getProfesionalToken } from "@/features/auth/profesional/profesional-session";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import {
  profesionalPanelService,
  type ProfesionalCategory,
  type ProfesionalPerfil,
} from "@/features/profesional/services/profesional-panel.service";
import { RegionFields } from "@/features/locations/RegionFields";
import { useI18n } from "@/i18n/I18nProvider";
import { getInitials } from "@/lib/get-initials";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";
import { isSameData } from "@/lib/is-same-data";
import { toastService } from "@/lib/toast.service";

const supportLinkClass = "font-semibold text-primary underline";

type ProfesionalPerfilDialogProps = {
  onClose: () => void;
  onPhotoChange: () => void;
};

/** Perfil del abogado: mismo popup que el del cliente, con sus datos de colegiación añadidos. */
export function ProfesionalPerfilDialog({ onClose, onPhotoChange }: ProfesionalPerfilDialogProps) {
  const { dictionary, locale } = useI18n();
  const { professional: t, profile } = dictionary;
  const { refresh } = useProfesionalResumen();
  const [perfil, setPerfil] = useState<ProfesionalPerfil | null>(null);
  const [account, setAccount] = useState<{ fotoUrl: string | null } | null>(null);
  const [specialties, setSpecialties] = useState<ProfesionalCategory[]>([]);
  const [form, setForm] = useState({ city: "", province: "" });
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useLockBodyScroll(true);

  useEffect(() => {
    let active = true;
    Promise.all([profesionalPanelService.getPerfil(), profesionalPanelService.getAccount()])
      .then(([data, own]) => {
        if (!active) return;
        setPerfil(data);
        setAccount(own);
        setForm({ city: data.city ?? "", province: data.province ?? "" });
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  // Aparte del resto: al cambiar de idioma solo se traducen los nombres, sin pisar lo escrito
  useEffect(() => {
    let active = true;
    profesionalPanelService
      .getEspecialidades(locale)
      .then((list) => active && setSpecialties(list.filter((item) => item.selected)))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [locale]);

  const changed = Boolean(perfil) && !isSameData(form, { city: perfil?.city ?? "", province: perfil?.province ?? "" });

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      setPerfil(await profesionalPanelService.updatePerfil(form));
      void refresh();
      toastService.success(t.saved);
    } catch {
      toastService.error(t.genericError);
    } finally {
      setSaving(false);
    }
  };

  const identityNote = (
    <p className="text-sm text-on-surface-variant">
      {t.identityLocked}{" "}
      <Link href="/soporte" className={supportLinkClass}>
        {t.identitySupport}
      </Link>
    </p>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-on-surface/40" aria-hidden />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profesional-perfil-title"
        className="relative z-10 flex h-[min(92vh,38rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-outline-variant/80 bg-surface-container-lowest shadow-[0_20px_56px_rgba(13,28,50,0.16)]"
      >
        <PopupHeader title={t.navProfile} titleId="profesional-perfil-title" icon="person" onClose={onClose} closeLabel={dictionary.common.close} />

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-3 sm:px-5 sm:py-4">
          {!perfil || !account ? (
            <p className={`text-body-md ${failed ? "text-error" : "text-on-surface-variant"}`}>{failed ? t.loadError : t.loading}</p>
          ) : (
            <form onSubmit={save} className="flex flex-1 flex-col gap-3">
              <AvatarPicker
                mediaUrl={account.fotoUrl}
                getToken={getProfesionalToken}
                initials={getInitials(perfil.fullName)}
                onUploaded={(fotoUrl) => {
                  setAccount({ ...account, fotoUrl });
                  onPhotoChange();
                }}
              />
              <p className={`flex w-fit items-center gap-1.5 self-center rounded-full px-3 py-1 text-sm font-semibold ${perfil.verified ? verifiedToneClass : "bg-amber-50 text-amber-800"}`}>
                <MaterialIcon name={perfil.verified ? "verified" : "schedule"} className="text-base" />
                {perfil.verified ? t.verifiedLabel : t.pendingVerification}
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ReadOnlyField label={profile.firstName} value={perfil.firstName} />
                <ReadOnlyField label={profile.lastName} value={perfil.lastName ?? "—"} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ReadOnlyField label={t.barAssociationLabel} value={perfil.barAssociation ?? "—"} />
                <ReadOnlyField label={t.barNumberLabel} value={perfil.barNumber} />
                <ReadOnlyField label={t.nationalIdLabel} value={perfil.nationalId ?? "—"} />
              </div>
              {identityNote}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <RegionFields
                  province={form.province}
                  town={form.city}
                  onChange={(next) => setForm({ province: next.province, city: next.town })}
                  provinceLabel={t.province}
                  townLabel={t.city}
                  fieldClass={popupFieldClass}
                  labelClass={popupLabelClass}
                />
              </div>
              <div className={`${popupLabelClass}`}>
                {t.specialtiesTitle}
                {specialties.length === 0 ? (
                  <p className="font-normal">{t.noSpecialties}</p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {specialties.map((item) => (
                      <li key={item.id} className="rounded-full bg-surface-container px-3 py-1 font-normal text-on-surface">
                        {item.name}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-sm font-normal">
                  {t.specialtiesLocked}{" "}
                  <Link href="/soporte" className={supportLinkClass}>
                    {t.contactSupport}
                  </Link>
                </p>
              </div>
              <div className="mt-auto flex justify-end pt-2">
                <button type="submit" disabled={saving || !changed} className="min-h-11 rounded-lg bg-primary-container px-5 py-2.5 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50 max-sm:w-full">
                  {saving ? t.saving : t.saveChanges}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
