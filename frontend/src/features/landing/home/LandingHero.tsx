"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import {
  CategoryAutocomplete,
  type CategoriaOption,
} from "@/features/search/filters/CategoryAutocomplete";
import { LocationAutocomplete } from "@/features/search/filters/LocationAutocomplete";
import { FadeIn } from "@/components/motion/FadeIn";
import { HERO_BACKGROUND_URL } from "@/features/landing/assets/landing-media";
import { resolveLocationFromInput } from "@/features/search/services/localidades.service";
import type { SpainLocality } from "@/models/localidad.model";

export function LandingHero() {
  const router = useRouter();
  const { locale, dictionary } = useI18n();
  const [location, setLocation] = useState<SpainLocality | null>(null);
  const [locationQuery, setLocationQuery] = useState("");
  const [category, setCategory] = useState<CategoriaOption | null>(null);
  const [canSearch, setCanSearch] = useState(false);

  const backgroundImage = `linear-gradient(rgba(13, 28, 50, 0.85), rgba(13, 28, 50, 0.85)), url(${HERO_BACKGROUND_URL})`;

  const runSearch = (selected: SpainLocality | null) => {
    void (async () => {
      // Sin límite de alcance: el visitante puede escribir provincia, municipio o zona
      const resolved = await resolveLocationFromInput(selected, locationQuery, locale);
      if (!resolved) return;
      const params = new URLSearchParams();
      if (resolved.geoLat != null && resolved.geoLng != null) {
        // GPS: mapa libre centrado en el usuario, sin círculo de radio
        params.set("map", "1");
        params.set("lat", String(resolved.geoLat));
        params.set("lng", String(resolved.geoLng));
      } else {
        params.set("ubicacion", resolved.searchValue);
      }
      if (category) params.set("categoria", String(category.id));
      router.push(`/busqueda?${params.toString()}`);
    })();
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(location);
  };

  return (
    <section
      className="relative z-30 flex w-full flex-col items-center overflow-visible bg-cover bg-center px-margin pb-16 pt-section-padding text-center text-on-primary sm:pb-20 md:pb-24"
      style={{ backgroundImage }}
    >
      <FadeIn>
        <h1 className="font-display-lg mx-auto mb-6 max-w-4xl text-display-lg font-semibold">
          Encuentra la seguridad legal que mereces
        </h1>
      </FadeIn>
      <FadeIn delay={0.18}>
        <p className="font-body-lg text-body-lg mx-auto mb-10 max-w-2xl text-on-primary-container sm:mb-12">
          Conectamos individuos y corporaciones con abogados exhaustivamente
          verificados. Búsqueda por especialidad y ubicación, garantizando
          confidencialidad y excelencia profesional.
        </p>
      </FadeIn>
      <FadeIn delay={0.36}>
      <form
        onSubmit={onSearch}
        className="relative z-20 mx-auto flex w-full max-w-5xl flex-col items-stretch gap-3 overflow-visible rounded-xl bg-surface-container-lowest p-3 text-left shadow-[0_8px_30px_rgb(0,0,0,0.04)] sm:gap-4 sm:p-4 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)_auto] md:items-center"
      >
        <CategoryAutocomplete
          variant="inline"
          className="w-full min-w-0"
          value={category}
          onChange={setCategory}
        />
        <LocationAutocomplete
          variant="inline"
          enterBehavior="submit"
          onEnterPress={(picked) => runSearch(picked ?? location)}
          onBrowseMap={() => {
            const params = new URLSearchParams();
            params.set("map", "1");
            if (category) params.set("categoria", String(category.id));
            router.push(`/busqueda?${params.toString()}`);
          }}
          className="w-full min-w-0"
          value={location}
          onChange={(next) => {
            setLocation(next);
            if (next) setCanSearch(true);
          }}
          onQueryChange={(query) => {
            setLocationQuery(query);
            setCanSearch(query.trim().length > 0);
          }}
          required
        />
        <button
          type="submit"
          disabled={!canSearch && !location}
          className="w-full min-h-11 shrink-0 rounded-lg bg-secondary px-8 py-3 font-label-caps text-label-caps uppercase text-on-secondary shadow-[0_2px_10px_rgb(119,90,25,0.2)] transition-colors hover:bg-secondary/90 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto md:min-w-[7.5rem] md:px-10"
        >
          {dictionary.search.searchLawyers}
        </button>
      </form>
      </FadeIn>
    </section>
  );
}
