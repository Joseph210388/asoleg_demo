"use client";

import { useRef, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { inputClass, labelClass } from "@/features/profesional/despacho/firm-field-styles";
import type { FirmForm } from "@/features/profesional/despacho/firm-form";
import { FirmLocationPicker, type MapPoint } from "@/features/profesional/despacho/FirmLocationPicker";
import { geocodeAddress, reverseGeocode } from "@/features/profesional/despacho/geocode-address";
import { resolveRegion } from "@/features/locations/regions";
import { RegionFields } from "@/features/locations/RegionFields";
import { useCookieConsent } from "@/features/legal/CookieConsentProvider";
import { MapConsentPlaceholder } from "@/features/legal/MapConsentPlaceholder";
import { FieldError } from "@/components/ui/FieldError";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

export type FirmContactFieldsProps = {
  form: FirmForm;
  canEdit: boolean;
  saving: boolean;
  onChange: (changes: Partial<FirmForm>) => void;
};

/** Datos de contacto y punto en el mapa: la dirección y el marcador se editan juntos. */
export function FirmContactFields({ form, canEdit, saving, onChange }: FirmContactFieldsProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { hasThirdPartyConsent } = useCookieConsent();
  const [searching, setSearching] = useState(false);
  const point = form.latitude !== null && form.longitude !== null ? { latitude: form.latitude, longitude: form.longitude } : null;

  const field = (key: Exclude<keyof FirmForm, "latitude" | "longitude" | "categoriaIds">, label: string, type = "text", wide = false) => (
    <label className={`${labelClass} ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      <input className={inputClass} type={type} value={form[key]} disabled={!canEdit || saving} onChange={(event) => onChange({ [key]: event.target.value })} />
      <FieldError />
    </label>
  );

  // Solo vale la respuesta del último punto marcado, aunque otra anterior tarde más en llegar
  const lastPick = useRef(0);
  const pick = async (next: MapPoint) => {
    onChange(next);
    const request = ++lastPick.current;
    const raw = await reverseGeocode(next).catch(() => null);
    // El mapa escribe los nombres a su manera: se pasan a los de la lista
    const region = raw ? await resolveRegion(raw.province, raw.city) : null;
    const found = raw && region ? { ...raw, province: region.province, city: region.town } : null;
    if (request !== lastPick.current) return;
    if (!found) {
      toastService.error(t.mapNoAddress);
      return;
    }
    // El piso es de la dirección anterior: solo se conserva si la calle y el número no cambian
    const sameDoor = found.street === form.street && found.streetNumber === form.streetNumber;
    onChange({ ...found, floorDoor: sameDoor ? form.floorDoor : "" });
    toastService.success(t.mapAddressFilled);
  };

  const search = async () => {
    if (!form.street.trim() || !form.city.trim()) {
      toastService.error(t.mapNeedAddress);
      return;
    }
    setSearching(true);
    const found = await geocodeAddress([`${form.street} ${form.streetNumber}`, form.city, form.province]).catch(() => null);
    setSearching(false);
    if (found) onChange(found);
    else toastService.error(t.mapNotFound);
  };

  return (
    // Sin items-start: la columna del mapa debe estirarse hasta el alto del formulario
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="grid min-w-0 grid-cols-1 content-start gap-4 sm:grid-cols-2">
        {field("phone", t.firmPhone, "tel")}
        {field("contactEmail", t.firmContactEmail, "email")}
        {field("webUrl", t.firmWebUrl, "url", true)}
        {field("street", t.firmStreet, "text", true)}
        {/* Tres datos cortos en una fila; en móvil estrecho no caben y el tercero baja. items-end alinea las cajas si un rótulo ocupa dos líneas */}
        <div className="grid grid-cols-2 items-end gap-4 min-[481px]:grid-cols-3 sm:col-span-2">
          {field("streetNumber", t.firmStreetNumber)}
          {field("floorDoor", t.firmFloorDoor)}
          {field("postalCode", t.firmPostalCode)}
        </div>
        <RegionFields
          province={form.province}
          town={form.city}
          onChange={(next) => onChange({ province: next.province, city: next.town })}
          provinceLabel={t.province}
          townLabel={t.city}
          fieldClass={inputClass}
          labelClass={labelClass}
          disabled={!canEdit || saving}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        {hasThirdPartyConsent ? (
          <div className="flex flex-1 flex-col gap-3">
            {canEdit ? (
              <button type="button" onClick={search} disabled={searching} className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-outline-variant px-4 text-body-md text-on-surface hover:bg-surface-container disabled:opacity-60">
                <MaterialIcon name="search" className="text-lg" />
                {searching ? t.mapSearching : t.mapSearch}
              </button>
            ) : null}
            {canEdit ? <p className="text-sm text-on-surface-variant">{t.mapHint}</p> : null}
            {/* En escritorio ocupa lo que deje el formulario; apilado necesita un alto propio */}
            <FirmLocationPicker point={point} onPick={canEdit ? pick : undefined} className="h-64 sm:h-80 lg:h-auto lg:min-h-64 lg:flex-1" />
          </div>
        ) : (
          <MapConsentPlaceholder compact />
        )}
      </div>
    </div>
  );
}
