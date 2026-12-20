"use client";

import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useCookieConsent } from "@/features/legal/CookieConsentProvider";
import { MapConsentPlaceholder } from "@/features/legal/MapConsentPlaceholder";
import { FirmLocationPicker, type MapPoint } from "@/features/profesional/despacho/FirmLocationPicker";
import { geocodeAddress } from "@/features/profesional/despacho/geocode-address";
import { useI18n } from "@/i18n/I18nProvider";

type FirmLocationViewProps = {
  point: MapPoint | null;
  address: string;
  city: string;
  province: string;
};

/** Dónde está el despacho: el punto marcado por el abogado o, si no hay, el que sale de la dirección. */
export function FirmLocationView({ point, address, city, province }: FirmLocationViewProps) {
  const { dictionary } = useI18n();
  const t = dictionary.admin.ficha;
  const { hasThirdPartyConsent } = useCookieConsent();
  // undefined: buscando; null: no se ha encontrado
  const [approximate, setApproximate] = useState<MapPoint | null | undefined>(undefined);
  // Se busca la dirección con la que se abrió la pestaña, no en cada tecla (política de Nominatim)
  const [query] = useState(() => [address, city, province]);
  const search = !point && hasThirdPartyConsent && Boolean(query[0]);

  useEffect(() => {
    if (!search) return;
    let active = true;
    geocodeAddress(query)
      .then((found) => active && setApproximate(found))
      .catch(() => active && setApproximate(null));
    return () => {
      active = false;
    };
  }, [search, query]);

  if (!hasThirdPartyConsent) return <MapConsentPlaceholder compact />;

  const shown = point ?? approximate ?? null;
  const note = point ? t.mapExact : approximate ? t.mapApproximate : search && approximate === undefined ? t.mapSearching : query[0] ? t.mapNone : t.mapNoAddress;

  return (
    <div className="flex flex-1 flex-col gap-3">
      <FirmLocationPicker point={shown} className="h-64 sm:h-80 lg:h-auto lg:min-h-64 lg:flex-1" />
      <p className="flex items-start gap-2 text-sm text-on-surface-variant">
        <MaterialIcon name={point ? "location_on" : "info"} className="shrink-0 text-lg text-secondary" />
        {note}
      </p>
      {shown ? (
        <a
          href={`https://www.openstreetmap.org/?mlat=${shown.latitude}&mlon=${shown.longitude}#map=18/${shown.latitude}/${shown.longitude}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 w-fit items-center gap-2 text-body-md font-semibold text-secondary"
        >
          {t.mapOpen}
          <MaterialIcon name="open_in_new" className="text-lg" />
        </a>
      ) : null}
    </div>
  );
}
