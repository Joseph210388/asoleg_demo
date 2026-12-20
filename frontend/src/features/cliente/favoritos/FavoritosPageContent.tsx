"use client";

import { filterByCategories } from "@/features/cliente/favoritos/filter-by-categories";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { BufeteMarkersMap } from "@/features/bufetes/BufeteMarkersMap";
import { getClienteToken } from "@/features/auth/cliente/cliente-session";
import { fetchFavoriteBufetes } from "@/features/cliente/favoritos/services/favoritos.service";
import { FavoritoResultCard } from "@/features/cliente/favoritos/FavoritoResultCard";
import {
  FavoritosFiltersBar,
  type FavoritosAppliedFilters,
  type FilterField,
} from "@/features/cliente/favoritos/FavoritosFiltersBar";
import { MapMarkerDetailCard } from "@/features/bufetes/MapMarkerDetailCard";
import type { MapPopupLabels } from "@/features/bufetes/map-marker-popup";
import {
  getFavoriteBufeteIds,
  subscribeFavoriteBufetes,
} from "@/features/bufetes/bufete-favorites";
import { useBufeteFavoriteToggle } from "@/features/bufetes/useBufeteFavoriteToggle";
import { ViewModeToggle, type ViewMode } from "@/features/search/filters/ViewModeToggle";
import { useSiteLayout } from "@/features/landing/shell/PublicSiteShell";
import { useI18n } from "@/i18n/I18nProvider";
import type { BufeteMapMarker } from "@/models/bufete.model";

type SortMode = "recent" | "relevance";

function hasMapCoordinates(marker: BufeteMapMarker): boolean {
  return (
    marker.latitud != null &&
    marker.longitud != null &&
    Number.isFinite(marker.latitud) &&
    Number.isFinite(marker.longitud)
  );
}

function sortMarkers(markers: BufeteMapMarker[], mode: SortMode): BufeteMapMarker[] {
  const copy = [...markers];
  if (mode === "recent") {
    copy.sort((a, b) => {
      const aTime = a.verificadoAt ? Date.parse(a.verificadoAt) : 0;
      const bTime = b.verificadoAt ? Date.parse(b.verificadoAt) : 0;
      return bTime - aTime || b.id - a.id;
    });
    return copy;
  }
  copy.sort((a, b) => Number(b.verificado) - Number(a.verificado) || a.id - b.id);
  return copy;
}

export function FavoritosPageContent() {
  const router = useRouter();
  const { locale, dictionary } = useI18n();
  const { favorites: t, common, search } = dictionary;
  const { setHideFooter } = useSiteLayout();

  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [markers, setMarkers] = useState<BufeteMapMarker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [appliedFilters, setAppliedFilters] = useState<FavoritosAppliedFilters>({
    categories: [],
    provinces: [],
    localities: [],
  });
  const [clienteLoggedIn, setClienteLoggedIn] = useState(false);

  const mapPopupLabels: MapPopupLabels = useMemo(
    () => ({
      contact: search.mapPopupContact,
      viewPhone: search.mapPopupPhoneShort,
      favorite: search.mapPopupFavorite,
      noCategory: search.mapPopupNoCategory,
    }),
    [search],
  );

  const reloadFavoriteIds = useCallback(() => {
    setFavoriteIds(getFavoriteBufeteIds());
  }, []);

  const loadFavorites = useCallback(async () => {
    const ids = getFavoriteBufeteIds();
    setFavoriteIds(ids);
    if (ids.length === 0) {
      setMarkers([]);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFavoriteBufetes(ids, locale);
      setMarkers(data);
    } catch (err) {
      const message =
        err instanceof Error && err.message === "missing-api"
          ? t.missingApi
          : err instanceof Error && err.message === "load-error"
            ? t.loadError
            : t.connectionError;
      setError(message);
      setMarkers([]);
    } finally {
      setLoading(false);
    }
  }, [locale, t.connectionError, t.loadError, t.missingApi]);

  useEffect(() => {
    const syncSession = () => {
      const loggedIn = Boolean(getClienteToken());
      setClienteLoggedIn(loggedIn);
      reloadFavoriteIds();
      if (!loggedIn) {
        setMarkers([]);
        setLoading(false);
        setError(null);
      }
    };
    syncSession();
    const onSession = () => {
      syncSession();
      if (Boolean(getClienteToken())) {
        void loadFavorites();
      }
    };
    window.addEventListener("storage", onSession);
    window.addEventListener("asoleg-cliente-session", onSession);
    return () => {
      window.removeEventListener("storage", onSession);
      window.removeEventListener("asoleg-cliente-session", onSession);
    };
  }, [loadFavorites, reloadFavoriteIds]);

  useEffect(() => {
    void loadFavorites();
    return subscribeFavoriteBufetes(() => {
      reloadFavoriteIds();
      void loadFavorites();
    });
  }, [loadFavorites, reloadFavoriteIds]);

  const filteredMarkers = useMemo(() => {
    let next = filterByCategories(markers, appliedFilters.categories);
    if (appliedFilters.provinces.length > 0) {
      const selected = new Set(appliedFilters.provinces);
      next = next.filter((marker) => selected.has(marker.provincia?.trim() ?? ""));
    }
    if (appliedFilters.localities.length > 0) {
      const selected = new Set(appliedFilters.localities);
      next = next.filter((marker) => selected.has(marker.ciudad?.trim() ?? ""));
    }
    return sortMarkers(next, sortMode);
  }, [markers, appliedFilters, sortMode]);

  const mapMarkers = useMemo(
    () => filteredMarkers.filter(hasMapCoordinates),
    [filteredMarkers],
  );

  const selectedMarker =
    selectedId != null
      ? (filteredMarkers.find((marker) => marker.id === selectedId) ?? null)
      : null;

  const clearFilters = () => {
    setAppliedFilters({ categories: [], provinces: [], localities: [] });
  };

  const clearFilterField = (field: FilterField) => {
    setAppliedFilters((current) => {
      if (field === "category") return { ...current, categories: [] };
      if (field === "province") return { ...current, provinces: [] };
      return { ...current, localities: [] };
    });
  };

  const favoriteMessages = useMemo(
    () => ({
      addedToast: search.favoriteAddedToast,
      removedToast: search.favoriteRemovedToast,
      confirmTitle: search.confirmRemoveFavoriteTitle,
      confirmMessage: t.confirmRemoveFavorite,
      confirmLabel: search.confirmRemoveFavoriteAction,
    }),
    [search, t.confirmRemoveFavorite],
  );

  const handleFavoriteRemoved = useCallback((id: number) => {
    setMarkers((current) => current.filter((marker) => marker.id !== id));
    setSelectedId((current) => (current === id ? null : current));
  }, []);

  const { requestRemove, confirmDialogProps } = useBufeteFavoriteToggle({
    favoriteIds,
    setFavoriteIds,
    clienteLoggedIn,
    onRequireLogin: () => router.push("/cliente"),
    messages: favoriteMessages,
    onRemoved: handleFavoriteRemoved,
  });

  const handleRemoveFavorite = requestRemove;

  const handlePopupFavorite = useCallback(
    (marker: BufeteMapMarker) => {
      handleRemoveFavorite(marker.id);
    },
    [handleRemoveFavorite],
  );

  const handlePopupContact = useCallback(
    (marker: BufeteMapMarker) => {
      if (!clienteLoggedIn) {
        router.push("/cliente");
        return;
      }
      const email = marker.emailContacto?.trim();
      if (email) window.location.href = `mailto:${email}`;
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
      if (phone) window.location.href = `tel:${phone}`;
    },
    [clienteLoggedIn, router],
  );

  const subtitle = t.subtitle.replace("{count}", String(filteredMarkers.length));
  const showNoMapCoordsHint =
    viewMode === "map" && filteredMarkers.length > mapMarkers.length;
  const isMapMode = viewMode === "map";

  useEffect(() => {
    setHideFooter(isMapMode);
    return () => setHideFooter(false);
  }, [isMapMode, setHideFooter]);

  useEffect(() => {
    if (!isMapMode) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMapMode]);

  const sortControls = (
    <>
      <span className="text-body-sm font-medium text-on-surface-variant">
        {common.sortBy}:
      </span>
      <button
        type="button"
        onClick={() => setSortMode("recent")}
        className={`inline-flex min-h-10 items-center rounded-full border px-3 py-1.5 text-body-sm ${
          sortMode === "recent"
            ? "border-primary text-primary"
            : "border-outline-variant text-on-surface-variant"
        }`}
      >
        {common.recent}
      </button>
      <button
        type="button"
        onClick={() => setSortMode("relevance")}
        className={`inline-flex min-h-10 items-center rounded-full border px-3 py-1.5 text-body-sm ${
          sortMode === "relevance"
            ? "border-primary text-primary"
            : "border-outline-variant text-on-surface-variant"
        }`}
      >
        {common.relevance}
      </button>
    </>
  );

  const filtersBarProps = {
    markers,
    applied: appliedFilters,
    onApply: setAppliedFilters,
    onClear: clearFilters,
    onClearField: clearFilterField,
  };

  return (
    <>
    <div
      className={`w-full bg-surface ${
        isMapMode
          ? "flex h-[calc(100dvh-4.5rem)] flex-col overflow-hidden sm:h-[calc(100dvh-5rem)] md:h-[calc(100dvh-5rem)]"
          : ""
      }`}
    >
      <div className="shrink-0 border-b border-outline-variant/30 bg-surface-container-low px-margin py-2">
        <div className="mx-auto flex w-full max-w-max-width flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h1 className="font-headline-sm text-headline-sm text-on-surface">
              {t.title}
            </h1>
            <p className="text-body-sm text-on-surface-variant">{subtitle}</p>
          </div>
          <ViewModeToggle
            viewMode={viewMode}
            onChange={setViewMode}
            ariaLabel={t.title}
          />
        </div>
      </div>

      {favoriteIds.length === 0 && !loading ? (
        <div className="mx-auto w-full max-w-max-width px-margin py-2">
          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest px-6 py-12 text-center sm:px-10">
            <MaterialIcon
              name="favorite_border"
              className="mx-auto text-5xl text-outline"
            />
            <h2 className="mt-4 font-headline-sm text-headline-sm text-on-surface">
              {t.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-prose text-body-md text-on-surface-variant">
              {t.emptyBody}
            </p>
            <Link
              href="/busqueda"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-container px-5 py-3 font-label-caps text-label-caps uppercase text-on-primary transition-colors hover:bg-primary-container/90"
            >
              {t.emptyCta}
            </Link>
          </div>
        </div>
      ) : isMapMode ? (
        <div className="relative min-h-0 flex-1">
          <div className="favoritos-map-layer absolute inset-0 isolate z-0">
            {loading ? (
              <div className="flex h-full items-center justify-center bg-surface-container-low text-body-md text-on-surface-variant">
                {common.loading}
              </div>
            ) : (
              <BufeteMarkersMap
                fill
                markers={mapMarkers}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onMapBackgroundClick={() => setSelectedId(null)}
              />
            )}
          </div>

          <div className="absolute top-3 left-3 z-500 max-w-[min(100%,calc(100vw-1.5rem))] sm:top-4 sm:left-4">
            <div className="rounded-xl border border-outline-variant bg-surface-container-lowest/95 p-2 shadow-lg backdrop-blur-sm">
              <FavoritosFiltersBar {...filtersBarProps} overlay />
            </div>
            {error ? (
              <p className="mt-2 rounded-lg border border-error/20 bg-error-container/95 px-4 py-2 text-body-sm text-on-error-container backdrop-blur-sm">
                {error}
              </p>
            ) : null}
            {showNoMapCoordsHint ? (
              <p className="mt-2 rounded-lg border border-outline-variant bg-surface-container-lowest/95 px-4 py-2 text-body-sm text-on-surface-variant backdrop-blur-sm">
                {t.noMapCoords}
              </p>
            ) : null}
          </div>

          {selectedMarker ? (
            <div className="absolute top-3 right-3 z-500 sm:top-4 sm:right-4">
              <MapMarkerDetailCard
                marker={selectedMarker}
                labels={mapPopupLabels}
                isFavorite
                onContact={handlePopupContact}
                onPhone={handlePopupPhone}
                onFavorite={handlePopupFavorite}
              />
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mx-auto w-full max-w-max-width px-margin py-2">
          <FavoritosFiltersBar {...filtersBarProps} sortControls={sortControls} />

          {error ? (
            <p className="mt-4 rounded-lg border border-error/20 bg-error-container px-4 py-3 text-body-sm text-on-error-container">
              {error}
            </p>
          ) : null}

          {loading ? (
            <p className="mt-8 text-center text-body-md text-on-surface-variant">
              {common.loading}
            </p>
          ) : filteredMarkers.length === 0 ? (
            <p className="mt-4 text-center text-body-md text-on-surface-variant">
              {t.noFilterResults}
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-4 sm:gap-5">
              {filteredMarkers.map((marker) => (
                <li key={marker.id}>
                  <FavoritoResultCard
                    marker={marker}
                    selected={selectedId === marker.id}
                    removeLabel={t.removeFavorite}
                    onRemoveFavorite={handleRemoveFavorite}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
    <ConfirmDialog {...confirmDialogProps} />
    </>
  );
}
