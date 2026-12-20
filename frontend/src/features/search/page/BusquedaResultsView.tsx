"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchLocalidadBySearchValue,
  fetchLocalityBoundary,
  fetchLocalityCoords,
  getLocalityLabel,
  resolveLocationFromInput,
  withGeolocation,
} from "@/features/search/services/localidades.service";
import type { MapViewport } from "@/features/bufetes/BufeteMarkersMap";
import type { SpainLocality } from "@/models/localidad.model";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FavoriteHeartIcon } from "@/components/ui/FavoriteHeartIcon";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getClienteToken } from "@/features/auth/cliente/cliente-session";
import { useClienteLogin } from "@/features/cliente/auth/ClienteLoginProvider";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import {
  CategoryAutocomplete,
  type CategoriaOption,
} from "@/features/search/filters/CategoryAutocomplete";
import { BusquedaResultCard } from "@/features/search/results/BusquedaResultCard";
import { LocationAutocomplete } from "@/features/search/filters/LocationAutocomplete";
import {
  busquedaTransition,
  mapCanvasVariants,
  mapCompactCardVariants,
  mapPanelVariants,
  mapResultsVariants,
} from "@/features/search/motion/busqueda-motion";
import {
  consumeAndApplyPendingFavorite,
  getFavoriteBufeteIds,
  subscribeFavoriteBufetes,
} from "@/features/bufetes/bufete-favorites";
import { createSavedSearch } from "@/features/cliente/profile/saved-searches";
import { useBufeteFavoriteToggle } from "@/features/bufetes/useBufeteFavoriteToggle";
import type { MapPopupLabels } from "@/features/bufetes/map-marker-popup";
import { shouldRecord } from "@/features/analytics/should-record";
import { MapMarkerDetailCard } from "@/features/bufetes/MapMarkerDetailCard";
import { ViewModeToggle, type ViewMode } from "@/features/search/filters/ViewModeToggle";
import { useI18n } from "@/i18n/I18nProvider";
import { useSiteLayout } from "@/features/landing/shell/PublicSiteShell";
import { toastService } from "@/lib/toast.service";
import { useMediaQuery } from "@/lib/useMediaQuery";
import type { BufeteMapMarker } from "@/models/bufete.model";
import type { LocalityBoundary } from "@/models/localidad.model";

const BufeteMarkersMap = dynamic(
  () =>
    import("@/features/bufetes/BufeteMarkersMap").then((m) => m.BufeteMarkersMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[220px] w-full items-center justify-center bg-surface-container-low text-body-md text-on-surface-variant">
        …
      </div>
    ),
  },
);

type SortMode = "relevance" | "recent";

type MapBounds = {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
};

const SPAIN_VIEWPORT: MapViewport = {
  center: [40.4168, -3.7038],
  zoom: 6,
};

function zoomForLocality(locality: SpainLocality | null): number {
  if (!locality) return 12;
  switch (locality.type) {
    case "comunidad":
      return 8;
    case "provincia":
      return 9;
    case "zona":
      return 13;
    default:
      return 12;
  }
}

type BusquedaResultsViewProps = {
  initialUbicacion: string;
  initialCategoriaId: number | null;
  initialLat?: number | null;
  initialLng?: number | null;
  /** Abrir directamente en navegación libre por mapa. */
  initialMapBrowse?: boolean;
};

export function BusquedaResultsView({
  initialUbicacion,
  initialCategoriaId,
  initialLat = null,
  initialLng = null,
  initialMapBrowse = false,
}: BusquedaResultsViewProps) {
  const router = useRouter();
  const { openLogin } = useClienteLogin();
  const { locale, dictionary } = useI18n();
  const { setHideFooter } = useSiteLayout();
  const reducedMotion = useReducedMotion();
  // Mismo corte que "lg" de Tailwind: a partir de aquí la lista lleva barra lateral
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const layoutTransition = busquedaTransition(0.5, Boolean(reducedMotion));

  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [sortMode, setSortMode] = useState<SortMode>("relevance");
  const [markers, setMarkers] = useState<BufeteMapMarker[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [clienteLoggedIn, setClienteLoggedIn] = useState(false);

  const [location, setLocation] = useState<SpainLocality | null>(null);
  const [locationQuery, setLocationQuery] = useState(initialUbicacion);
  const [appliedLocality, setAppliedLocality] = useState<SpainLocality | null>(null);
  const [category, setCategory] = useState<CategoriaOption | null>(null);
  const [appliedUbicacion, setAppliedUbicacion] = useState(initialUbicacion);
  const [appliedCategoriaId, setAppliedCategoriaId] = useState<number | null>(
    initialCategoriaId,
  );
  const [appliedGeo, setAppliedGeo] = useState<{ lat: number; lng: number } | null>(
    initialLat != null && initialLng != null ? { lat: initialLat, lng: initialLng } : null,
  );
  const [mapBrowseMode, setMapBrowseMode] = useState(
    initialMapBrowse || (initialLat != null && initialLng != null),
  );
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);
  const [mapViewport, setMapViewport] = useState<MapViewport | null>(
    initialMapBrowse || (initialLat != null && initialLng != null)
      ? initialLat != null && initialLng != null
        ? { center: [initialLat, initialLng], zoom: 13 }
        : SPAIN_VIEWPORT
      : null,
  );
  const [mapBoundary, setMapBoundary] = useState<LocalityBoundary | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  // Solo cuenta en pantallas pequeñas: en escritorio los filtros están siempre visibles
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (initialMapBrowse || (initialLat != null && initialLng != null)) {
      setViewMode("map");
    }
  }, [initialMapBrowse, initialLat, initialLng]);

  useEffect(() => {
    const syncSession = () => {
      const loggedIn = Boolean(getClienteToken());
      setClienteLoggedIn(loggedIn);
      if (loggedIn) {
        const pending = consumeAndApplyPendingFavorite();
        if (pending?.added) {
          setFavoriteIds(pending.ids);
          toastService.success(dictionary.search.favoriteAddedToast, {
            icon: <FavoriteHeartIcon filled className="size-5 shrink-0 text-error" />,
          });
        } else {
          setFavoriteIds(pending?.ids ?? getFavoriteBufeteIds());
        }
      } else {
        setFavoriteIds([]);
      }
    };
    syncSession();
    window.addEventListener("storage", syncSession);
    window.addEventListener("asoleg-cliente-session", syncSession);
    const unsubscribeFavorites = subscribeFavoriteBufetes(() => {
      syncSession();
    });
    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener("asoleg-cliente-session", syncSession);
      unsubscribeFavorites();
    };
  }, [dictionary.search.favoriteAddedToast]);

  const isBufeteFavorite = useCallback(
    (id: number) => clienteLoggedIn && favoriteIds.includes(id),
    [clienteLoggedIn, favoriteIds],
  );

  const favoriteMessages = useMemo(
    () => ({
      addedToast: dictionary.search.favoriteAddedToast,
      removedToast: dictionary.search.favoriteRemovedToast,
      confirmTitle: dictionary.search.confirmRemoveFavoriteTitle,
      confirmMessage: dictionary.search.confirmRemoveFavorite,
      confirmLabel: dictionary.search.confirmRemoveFavoriteAction,
    }),
    [dictionary.search],
  );

  const { requestToggle, confirmDialogProps } = useBufeteFavoriteToggle({
    favoriteIds,
    setFavoriteIds,
    clienteLoggedIn,
    onRequireLogin: openLogin,
    messages: favoriteMessages,
    onRemoved: (id) => setSelectedId((current) => (current === id ? null : current)),
  });

  const handleToggleFavorite = requestToggle;

  const hasSearchArea = Boolean(
    mapBrowseMode || appliedUbicacion.trim() || appliedGeo,
  );
  const isMapFullscreen = viewMode === "map" && hasSearchArea;

  const mapPopupLabels = useMemo<MapPopupLabels>(
    () => ({
      contact: dictionary.search.mapPopupContact,
      viewPhone: dictionary.search.mapPopupPhoneShort,
      favorite: dictionary.search.mapPopupFavorite,
      noCategory: dictionary.search.mapPopupNoCategory,
    }),
    [dictionary.search],
  );

  const handlePopupContact = useCallback(
    (marker: BufeteMapMarker) => {
      if (!clienteLoggedIn) {
        router.push("/cliente");
        return;
      }
      const email = marker.emailContacto?.trim();
      if (email) {
        window.location.href = `mailto:${email}`;
      }
    },
    [clienteLoggedIn, router],
  );

  const handlePopupPhone = useCallback(
    (marker: BufeteMapMarker) => {
      if (!clienteLoggedIn) {
        router.push("/cliente");
        return;
      }
      const phone = marker.telefono?.trim();
      if (phone) {
        window.location.href = `tel:${phone}`;
      }
    },
    [clienteLoggedIn, router],
  );

  const handlePopupFavorite = useCallback(
    (marker: BufeteMapMarker) => {
      handleToggleFavorite(marker.id);
      if (!isBufeteFavorite(marker.id)) {
        setSelectedId(marker.id);
      }
    },
    [handleToggleFavorite, isBufeteFavorite],
  );

  const handleDismissMapSelection = useCallback(() => {
    setSelectedId(null);
  }, []);

  // Ficha y filtros no conviven: en móvil se taparían entre sí
  const handleSelectMarker = useCallback((id: number) => {
    setSelectedId(id);
    setFiltersOpen(false);
  }, []);

  const handleMapBackgroundClick = useCallback(() => {
    setSelectedId(null);
    setFiltersOpen(false);
  }, []);

  const toggleFilters = () => {
    setSelectedId(null);
    setFiltersOpen((open) => !open);
  };

  const enterMapBrowse = useCallback(
    (center?: { lat: number; lng: number }, label?: string) => {
      setMapBrowseMode(true);
      setViewMode("map");
      setMapBoundary(null);
      setLocationError(null);
      setAppliedUbicacion("");
      if (center) {
        setAppliedGeo(center);
        setMapViewport({ center: [center.lat, center.lng], zoom: 13 });
        setLocationQuery(label ?? dictionary.search.currentLocation);
      } else {
        setAppliedGeo(null);
        setAppliedLocality(null);
        setLocation(null);
        setLocationQuery(dictionary.search.browseViaMap);
        setMapViewport(SPAIN_VIEWPORT);
        setMapBounds(null);
      }
      const params = new URLSearchParams();
      params.set("map", "1");
      if (center) {
        params.set("lat", String(center.lat));
        params.set("lng", String(center.lng));
      }
      if (category) params.set("categoria", String(category.id));
      router.push(`/busqueda?${params.toString()}`);
    },
    [category, dictionary.search.browseViaMap, dictionary.search.currentLocation, router],
  );

  const handleBrowseMap = useCallback(() => {
    enterMapBrowse();
  }, [enterMapBrowse]);

  const handleViewportChange = useCallback(
    (next: MapBounds & { center: [number, number]; zoom: number }) => {
      if (!mapBrowseMode) return;
      setMapBounds({
        minLat: next.minLat,
        maxLat: next.maxLat,
        minLng: next.minLng,
        maxLng: next.maxLng,
      });
    },
    [mapBrowseMode],
  );

  const mapProps = {
    markers,
    selectedId,
    onSelect: handleSelectMarker,
    onMapBackgroundClick: handleMapBackgroundClick,
    viewport: mapViewport,
    boundary: mapBrowseMode ? null : mapBoundary,
    searchRadius: null as null,
    preserveViewport: mapBrowseMode,
    onViewportChange: mapBrowseMode ? handleViewportChange : undefined,
    onDismissSelection: handleDismissMapSelection,
  };

  const selectedMarker =
    selectedId != null ? (markers.find((m) => m.id === selectedId) ?? null) : null;

  useEffect(() => {
    setHideFooter(isMapFullscreen);
    return () => setHideFooter(false);
  }, [isMapFullscreen, setHideFooter]);

  useEffect(() => {
    if (!isMapFullscreen) return;
    // Con el body a la altura de la ventana, el mapa rellena justo lo que dejan cabecera y migas
    document.body.style.overflow = "hidden";
    document.body.style.height = "100dvh";
    return () => {
      document.body.style.overflow = "";
      document.body.style.height = "";
    };
  }, [isMapFullscreen]);

  useEffect(() => {
    if (!initialUbicacion.trim() && initialLat == null && initialLng == null) {
      if (initialMapBrowse) {
        setMapBrowseMode(true);
        setViewMode("map");
        setMapViewport(SPAIN_VIEWPORT);
        setLocationQuery(dictionary.search.browseViaMap);
        return;
      }
      setAppliedUbicacion("");
      setAppliedLocality(null);
      setAppliedGeo(null);
      setLocation(null);
      setLocationQuery("");
      return;
    }
    let cancelled = false;
    void (async () => {
      const found = initialUbicacion.trim()
        ? await fetchLocalidadBySearchValue(initialUbicacion, locale)
        : null;
      if (cancelled) return;
      setAppliedUbicacion(initialUbicacion);
      const geo =
        initialLat != null && initialLng != null
          ? { lat: initialLat, lng: initialLng }
          : null;
      setAppliedGeo(geo);
      const locality =
        found && geo ? withGeolocation(found, geo.lat, geo.lng) : found;
      setAppliedLocality(locality);
      setLocation(locality);
      setLocationQuery(
        locality?.isCurrentLocation
          ? dictionary.search.currentLocation
          : locality
            ? getLocalityLabel(locality, locale)
            : initialUbicacion,
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [
    initialUbicacion,
    initialLat,
    initialLng,
    initialMapBrowse,
    locale,
    dictionary.search.currentLocation,
    dictionary.search.browseViaMap,
  ]);

  useEffect(() => {
    setAppliedCategoriaId(initialCategoriaId);
  }, [initialCategoriaId]);

  useEffect(() => {
    if (!initialCategoriaId) {
      setCategory(null);
      return;
    }
    const base = getPublicApiBase();
    if (!base) return;
    void (async () => {
      try {
        const res = await fetch(`${base}/categorias?lang=${locale}`);
        if (!res.ok) return;
        const data = (await res.json()) as CategoriaOption[];
        const match = data.find((item) => item.id === initialCategoriaId) ?? null;
        setCategory(match);
      } catch {
        setCategory(null);
      }
    })();
  }, [initialCategoriaId, locale]);

  useEffect(() => {
    if (mapBrowseMode) {
      if (appliedGeo) {
        setMapViewport({
          center: [appliedGeo.lat, appliedGeo.lng],
          zoom: 13,
        });
      }
      return;
    }
    if (appliedGeo) {
      setMapViewport({
        center: [appliedGeo.lat, appliedGeo.lng],
        zoom: 13,
      });
      return;
    }
    if (!appliedUbicacion.trim()) {
      setMapViewport(null);
      return;
    }

    let cancelled = false;
    void (async () => {
      const coords = await fetchLocalityCoords(appliedUbicacion, locale);
      if (cancelled) return;
      if (!coords) {
        setMapViewport(null);
        return;
      }
      setMapViewport({
        center: [coords.lat, coords.lng],
        zoom: zoomForLocality(appliedLocality),
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [appliedGeo, appliedUbicacion, appliedLocality, locale, mapBrowseMode]);

  useEffect(() => {
    if (mapBrowseMode || appliedGeo) {
      setMapBoundary(null);
      return;
    }
    if (!appliedUbicacion.trim()) {
      setMapBoundary(null);
      return;
    }

    let cancelled = false;
    void (async () => {
      const boundary = await fetchLocalityBoundary(appliedUbicacion, locale);
      if (!cancelled) setMapBoundary(boundary);
    })();

    return () => {
      cancelled = true;
    };
  }, [appliedGeo, appliedUbicacion, locale, mapBrowseMode]);

  const loadMarkers = useCallback(
    async (
      ubicacion: string,
      categoriaId: number | null,
      sort: SortMode,
      geo: { lat: number; lng: number } | null,
      browse: boolean,
      bounds: MapBounds | null,
    ) => {
      const base = getPublicApiBase();
      if (!base) {
        setError(dictionary.search.missingApi);
        setLoading(false);
        return;
      }
      if (browse && !bounds) {
        setMarkers([]);
        setSelectedId(null);
        setLoading(false);
        return;
      }
      if (!browse && !geo && !ubicacion.trim()) {
        setMarkers([]);
        setSelectedId(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set("sort", sort);
        params.set("lang", locale);
        if (categoriaId) params.set("categoriaId", String(categoriaId));
        if (browse && bounds) {
          params.set("minLat", String(bounds.minLat));
          params.set("maxLat", String(bounds.maxLat));
          params.set("minLng", String(bounds.minLng));
          params.set("maxLng", String(bounds.maxLng));
        } else {
          params.set("ubicacion", ubicacion.trim());
          // Para «provincias con más búsquedas»: cambiar el orden o recargar no cuenta otra vez
          if (shouldRecord(`search.${ubicacion.trim()}.${categoriaId ?? ""}`)) params.set("registrar", "true");
        }
        const res = await fetch(`${base}/bufetes/map?${params.toString()}`);
        if (!res.ok) {
          setError(dictionary.search.loadError);
          setMarkers([]);
          setSelectedId(null);
          return;
        }
        const data = (await res.json()) as BufeteMapMarker[];
        setMarkers(data);
        if (!browse) setSelectedId(null);
      } catch {
        setError(dictionary.search.connectionError);
        setMarkers([]);
        setSelectedId(null);
      } finally {
        setLoading(false);
      }
    },
    [dictionary, locale],
  );

  useEffect(() => {
    if (mapBrowseMode) {
      if (!mapBounds) return;
      void loadMarkers(
        "",
        appliedCategoriaId,
        sortMode,
        null,
        true,
        mapBounds,
      );
      return;
    }
    if (!appliedGeo && !appliedUbicacion.trim()) {
      setMarkers([]);
      setSelectedId(null);
      return;
    }
    void loadMarkers(
      appliedUbicacion,
      appliedCategoriaId,
      sortMode,
      appliedGeo,
      false,
      null,
    );
  }, [
    appliedUbicacion,
    appliedCategoriaId,
    sortMode,
    appliedGeo,
    mapBrowseMode,
    mapBounds,
    loadMarkers,
  ]);

  const applyFilters = (picked?: SpainLocality) => {
    void (async () => {
      const resolved = await resolveLocationFromInput(
        picked ?? location,
        locationQuery,
        locale,
      );
      if (!resolved) {
        setLocationError(dictionary.search.locationRequired);
        return;
      }
      setLocationError(null);
      setFiltersOpen(false);
      setLocation(resolved.locality);
      setAppliedLocality(resolved.locality);

      const geo =
        resolved.geoLat != null && resolved.geoLng != null
          ? { lat: resolved.geoLat, lng: resolved.geoLng }
          : null;

      // GPS: abrir mapa sin círculo y cargar despachos del viewport
      if (geo || resolved.locality.isCurrentLocation) {
        enterMapBrowse(
          geo ?? undefined,
          dictionary.search.currentLocation,
        );
        if (category) setAppliedCategoriaId(category.id);
        return;
      }

      const ubicacion = resolved.searchValue;
      setMapBrowseMode(false);
      setMapBounds(null);
      const params = new URLSearchParams();
      params.set("ubicacion", ubicacion);
      if (category) params.set("categoria", String(category.id));
      router.push(`/busqueda?${params.toString()}`);
      setAppliedUbicacion(ubicacion);
      setAppliedGeo(null);
      setAppliedCategoriaId(category?.id ?? null);
    })();
  };

  // Guarda la zona y la especialidad que el usuario ve aplicadas en ese momento
  const handleSaveSearch = async () => {
    if (!hasSearchArea) return;
    const result = await createSavedSearch(
      { ubicacion: appliedUbicacion.trim(), categoriaId: appliedCategoriaId },
      locale,
    );
    if (result.ok) {
      toastService.success(dictionary.profile.searchSavedToast);
    } else {
      toastService.error(
        result.status === 409 ? dictionary.profile.searchLimitReached : dictionary.profile.searchSaveError,
      );
    }
  };

  const displayLocality = appliedLocality ?? location;
  const locationLabel = mapBrowseMode
    ? appliedGeo
      ? dictionary.search.currentLocation
      : dictionary.search.browseViaMap
    : displayLocality?.isCurrentLocation
      ? dictionary.search.currentLocation
      : displayLocality
        ? getLocalityLabel(displayLocality, locale)
        : appliedUbicacion || "—";

  const breadcrumbRegion = mapBrowseMode
    ? locationLabel
    : displayLocality?.comunidad ?? appliedUbicacion;

  const resultsLabel =
    markers.length === 1
      ? dictionary.search.resultsCount.replace("{count}", String(markers.length))
      : dictionary.search.resultsCountPlural.replace(
          "{count}",
          String(markers.length),
        );

  const titleText = loading
    ? dictionary.search.titleLoading.replace("{location}", locationLabel)
    : (markers.length === 1 ? dictionary.search.titleSingular : dictionary.search.title)
        .replace("{count}", String(markers.length))
        .replace("{location}", locationLabel);

  const filterPanelClass =
    "relative z-30 overflow-visible rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-sm";

  const filtersInner = (
    <>
      <h2 className="mb-4 font-headline-sm text-headline-sm text-on-surface">
        {dictionary.search.filtersTitle}
      </h2>
      <div className="space-y-4">
        <LocationAutocomplete
          value={location}
          onChange={setLocation}
          onQueryChange={setLocationQuery}
          enterBehavior="submit"
          onEnterPress={applyFilters}
          onBrowseMap={handleBrowseMap}
          required={!mapBrowseMode}
          error={locationError}
        />
        <CategoryAutocomplete value={category} onChange={setCategory} />
        <button
          type="button"
          onClick={() => applyFilters()}
          className="flex min-h-11 w-full items-center justify-center rounded-lg bg-primary-container px-4 py-3 font-label-caps text-label-caps uppercase text-on-primary transition-colors hover:bg-primary-container/90"
        >
          {dictionary.search.applyFilters}
        </button>
      </div>
    </>
  );


  // Se usa en la barra de tablet y en la tarjeta de la barra lateral de escritorio
  const renderSaveSearchButton = (className: string) => (
    <button
      type="button"
      onClick={handleSaveSearch}
      disabled={!hasSearchArea}
      className={`flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-2 font-label-caps text-label-caps uppercase text-on-primary transition-colors hover:bg-primary-container/90 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      <MaterialIcon name="notifications" className="text-lg" />
      {dictionary.common.saveSearch}
    </button>
  );

  const listToolbarButtonClass =
    "flex min-h-11 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md font-medium text-on-surface";

  const sortControls = (
    <div className="flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant">
      <span className="font-medium">{dictionary.common.sortBy}:</span>
      <button
        type="button"
        onClick={() => setSortMode("relevance")}
        className={`min-h-9 rounded-full border px-3 py-1 ${
          sortMode === "relevance"
            ? "border-primary text-primary"
            : "border-outline-variant"
        }`}
      >
        {dictionary.common.relevance}
      </button>
      <button
        type="button"
        onClick={() => setSortMode("recent")}
        className={`min-h-9 rounded-full border px-3 py-1 ${
          sortMode === "recent"
            ? "border-primary text-primary"
            : "border-outline-variant"
        }`}
      >
        {dictionary.common.recent}
      </button>
    </div>
  );

  return (
    <>
    <LayoutGroup id="busqueda-search">
      <div
        className={`w-full bg-surface ${isMapFullscreen ? "flex min-h-0 flex-1 flex-col overflow-hidden" : ""}`}
      >
        <div className="border-b border-outline-variant/30 bg-surface-container-low px-margin py-3">
          <nav
            aria-label="Breadcrumb"
            className="mx-auto flex w-full max-w-max-width flex-wrap items-center gap-x-1 gap-y-0.5 text-body-sm text-on-surface-variant [&>span]:max-w-[min(100%,12rem)] [&>span]:truncate sm:[&>span]:max-w-none"
          >
            <Link href="/" className="hover:text-primary hover:underline">
              {dictionary.search.breadcrumbRoot}
            </Link>
            <MaterialIcon name="chevron_right" className="text-base" />
            <span>{breadcrumbRegion}</span>
            {displayLocality?.provincia ? (
              <>
                <MaterialIcon name="chevron_right" className="text-base" />
                <span>{displayLocality.provincia}</span>
              </>
            ) : null}
            {displayLocality?.type === "municipio" ? (
              <>
                <MaterialIcon name="chevron_right" className="text-base" />
                <span>{displayLocality.name}</span>
              </>
            ) : null}
            {displayLocality?.type === "zona" ? (
              <>
                <MaterialIcon name="chevron_right" className="text-base" />
                <span>{displayLocality.municipio}</span>
                <MaterialIcon name="chevron_right" className="text-base" />
                <span>{displayLocality.name}</span>
              </>
            ) : null}
          </nav>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col">
          <AnimatePresence mode="wait" initial={false}>
            {isMapFullscreen ? (
              <motion.div
                key="map-view"
                className="relative min-h-0 w-full flex-[1_1_calc(100dvh-8rem)]"
                variants={mapCanvasVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <motion.div
                  className="absolute inset-0 z-0"
                  variants={mapCanvasVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <BufeteMarkersMap fill {...mapProps} />
                </motion.div>

                <div className="absolute top-3 left-3 z-40 flex flex-col items-start gap-2 sm:top-4 sm:left-4 md:left-auto md:right-4 md:items-end">
                  <div className="flex items-center gap-2">
                    <ViewModeToggle
                      viewMode={viewMode}
                      onChange={setViewMode}
                      layoutTransition={layoutTransition}
                      morphLayout
                      ariaLabel="Vista de resultados"
                    />
                    <button
                      type="button"
                      onClick={toggleFilters}
                      aria-expanded={filtersOpen}
                      aria-controls="busqueda-filtros-mapa"
                      className="flex min-h-12 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest/95 px-3 text-body-md font-medium text-on-surface shadow-md backdrop-blur-sm md:hidden"
                    >
                      <MaterialIcon name="tune" className="text-lg" />
                      <span className="max-[379px]:sr-only">{dictionary.search.filtersTitle}</span>
                      <MaterialIcon
                        name={filtersOpen ? "expand_less" : "expand_more"}
                        className="text-lg max-[379px]:hidden"
                      />
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {selectedMarker ? (
                      <motion.div
                        key={selectedMarker.id}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                      >
                        <MapMarkerDetailCard
                          marker={selectedMarker}
                          labels={mapPopupLabels}
                          isFavorite={isBufeteFavorite(selectedMarker.id)}
                          onContact={handlePopupContact}
                          onPhone={handlePopupPhone}
                          onFavorite={handlePopupFavorite}
                        />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>

                <motion.div
                  className="pointer-events-none absolute inset-0 z-30 flex max-w-full flex-col gap-2 md:right-auto md:top-4 md:bottom-4 md:left-4 md:w-[min(100%,20rem)] lg:w-[min(100%,22rem)]"
                  variants={mapPanelVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  {/* En móvil cuelga del botón "Filtros"; el margen superior deja libre la barra */}
                  <div
                    id="busqueda-filtros-mapa"
                    className={`pointer-events-auto shrink-0 max-md:mx-3 max-md:mt-18 ${
                      filtersOpen ? "" : "max-md:hidden"
                    }`}
                  >
                    <div className={`${filterPanelClass} shadow-lg`}>{filtersInner}</div>
                  </div>

                  {/* En móvil la lista es una franja baja y se aparta mientras hay ficha abierta */}
                  <motion.div
                    className={`pointer-events-auto flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest/95 shadow-lg backdrop-blur-sm max-md:mx-2 max-md:mb-2 max-md:mt-auto max-md:max-h-[min(30dvh,14rem)] max-md:flex-none ${
                      selectedMarker || filtersOpen ? "max-md:hidden" : ""
                    }`}
                    variants={mapResultsVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <div className="shrink-0 border-b border-outline-variant/40 px-3 py-2.5 sm:px-4">
                      <p className="font-body-md font-medium text-on-surface">{resultsLabel}</p>
                      <div className="mt-2">{sortControls}</div>
                    </div>
                    {error ? (
                      <p className="shrink-0 border-b border-error/20 bg-error-container px-3 py-2 text-body-sm text-on-error-container">
                        {error}
                      </p>
                    ) : null}
                    <ul className="min-h-0 flex-1 overflow-y-auto">
                      <AnimatePresence initial={false}>
                        {markers.map((marker, index) => (
                          <motion.li
                            key={marker.id}
                            custom={index}
                            variants={mapCompactCardVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                          >
                            <BusquedaResultCard
                              marker={marker}
                              selected={selectedId === marker.id}
                              favoriteLabel={dictionary.search.mapPopupFavorite}
                              isFavorite={isBufeteFavorite(marker.id)}
                              onToggleFavorite={handleToggleFavorite}
                              variant="compact"
                            />
                          </motion.li>
                        ))}
                      </AnimatePresence>
                      {!loading && markers.length === 0 ? (
                        <li className="px-4 py-8 text-center text-body-md text-on-surface-variant">
                          {dictionary.search.noResults}
                        </li>
                      ) : null}
                    </ul>
                  </motion.div>
                </motion.div>
              </motion.div>
            ) : (
              <div
                key="list-view"
                className="mx-auto w-full max-w-max-width px-margin py-6 sm:py-8"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <h1 className="font-display-lg text-headline-md text-on-surface">{titleText}</h1>
                    <p className="mt-1 text-sm text-on-surface-variant">{dictionary.search.rankingNote}</p>
                  </div>

                  <ViewModeToggle
                    viewMode={viewMode}
                    onChange={setViewMode}
                    layoutTransition={layoutTransition}
                    ariaLabel="Vista de resultados"
                    className="max-lg:hidden"
                  />
                </div>

                <div className="mt-4 flex flex-col gap-4 lg:mt-8 lg:flex-row lg:items-start lg:gap-8">
                  <aside
                    id="busqueda-filtros"
                    className="w-full shrink-0 lg:sticky lg:top-20 lg:max-w-sm lg:self-start"
                  >
                    {/* Móvil y tablet: barra de botones para dejar la lista a todo el ancho */}
                    <div className="flex flex-wrap items-center gap-2 lg:hidden">
                      {hasSearchArea ? (
                        <>
                          <button
                            type="button"
                            onClick={toggleFilters}
                            aria-expanded={filtersOpen}
                            aria-controls="busqueda-filtros-lista"
                            className={listToolbarButtonClass}
                          >
                            <MaterialIcon name="tune" className="text-lg" />
                            {dictionary.search.filtersTitle}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFiltersOpen(false);
                              setViewMode("map");
                            }}
                            className={listToolbarButtonClass}
                          >
                            <MaterialIcon name="map" className="text-lg" />
                            {dictionary.common.map}
                          </button>
                        </>
                      ) : null}
                      {clienteLoggedIn ? renderSaveSearchButton("ml-auto") : null}
                    </div>

                    {clienteLoggedIn ? (
                      <div className="mb-4 rounded-xl border border-secondary/30 bg-secondary-container/30 p-4 max-lg:hidden">
                        {renderSaveSearchButton("mt-3 w-full")}
                        <p className="mt-2 text-body-sm text-on-surface-variant">
                          {dictionary.common.saveSearchHint}
                        </p>
                      </div>
                    ) : null}

                    {/* Sin zona elegida los filtros van abiertos: son el único camino para empezar */}
                    <div
                      id="busqueda-filtros-lista"
                      className={`${filterPanelClass} max-lg:mt-3 ${
                        filtersOpen || !hasSearchArea ? "" : "max-lg:hidden"
                      }`}
                    >
                      {filtersInner}
                    </div>

                    {hasSearchArea && isDesktop ? (
                      <div className="relative mt-4 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
                        <div className="busqueda-mini-map relative h-40 w-full">
                          <BufeteMarkersMap compact {...mapProps} />
                          <button
                            type="button"
                            onClick={() => setViewMode("map")}
                            className="absolute inset-0 z-10 cursor-pointer border-0 bg-transparent transition-colors hover:bg-primary-container/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container"
                            aria-label={dictionary.common.viewOnMap}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setViewMode("map")}
                          className="flex min-h-11 w-full items-center justify-center gap-2 border-t border-outline-variant/40 px-4 py-2 text-body-md text-primary hover:bg-surface-container-low"
                        >
                          <MaterialIcon name="map" className="text-lg" />
                          {dictionary.common.viewOnMap}
                        </button>
                      </div>
                    ) : null}
                  </aside>

                  <section className="min-w-0 flex-1">
                    {!hasSearchArea ? (
                      <div className="rounded-xl border border-dashed border-outline-variant px-4 py-12 text-center sm:px-8">
                        <MaterialIcon
                          name="location_searching"
                          className="mx-auto text-5xl text-outline"
                        />
                        <p className="mt-4 font-headline-sm text-headline-sm text-on-surface">
                          {dictionary.search.locationRequired}
                        </p>
                        <p className="mx-auto mt-2 max-w-md text-body-md text-on-surface-variant">
                          {dictionary.search.locationRequiredHint}
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="mb-4 flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant">
                          {sortControls}
                          <span className="w-full sm:ml-auto sm:w-auto">{resultsLabel}</span>
                        </div>

                        {error ? (
                          <p className="mb-4 rounded-lg border border-error/30 bg-error-container px-4 py-3 text-body-md text-on-error-container">
                            {error}
                          </p>
                        ) : null}

                        <ul className="flex flex-col gap-4">
                          {markers.map((marker) => (
                            <li key={marker.id}>
                              <BusquedaResultCard
                                marker={marker}
                                selected={selectedId === marker.id}
                                favoriteLabel={dictionary.search.mapPopupFavorite}
                                isFavorite={isBufeteFavorite(marker.id)}
                                onToggleFavorite={handleToggleFavorite}
                              />
                            </li>
                          ))}
                          {!loading && markers.length === 0 ? (
                            <li className="rounded-xl border border-dashed border-outline-variant px-4 py-12 text-center text-body-md text-on-surface-variant">
                              {dictionary.search.noResults}
                            </li>
                          ) : null}
                        </ul>
                      </>
                    )}
                  </section>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
    <ConfirmDialog {...confirmDialogProps} />
    </>
  );
}
