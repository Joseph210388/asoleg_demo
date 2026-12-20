"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GeoJsonObject } from "geojson";
import { useCookieConsent } from "@/features/legal/CookieConsentProvider";
import { MapConsentPlaceholder } from "@/features/legal/MapConsentPlaceholder";
import type { BufeteMapMarker } from "@/models/bufete.model";
import type { LocalityBoundary } from "@/models/localidad.model";

export type MapViewport = {
  center: [number, number];
  zoom: number;
};

export type MapSearchRadius = {
  center: [number, number];
  radiusKm: number;
};

type BufeteMarkersMapProps = {
  markers: BufeteMapMarker[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  /** Vista reducida para la barra lateral de búsqueda */
  compact?: boolean;
  /** Mapa a pantalla completa (vista Idealista) */
  fill?: boolean;
  /** Ficha de despacho: ocupa el alto del contenedor padre sin desbordar */
  embedded?: boolean;
  /** Centro cuando no hay marcadores ni capas de zona */
  viewport?: MapViewport | null;
  /** Contorno coloreado de provincia/municipio/comunidad */
  boundary?: LocalityBoundary | null;
  /** Círculo de radio alrededor de la ubicación GPS */
  searchRadius?: MapSearchRadius | null;
  /** No reencuadrar el mapa al actualizar marcadores (navegación libre). */
  preserveViewport?: boolean;
  /** Al mover/hacer zoom el mapa (debounced); bounds del viewport visible. */
  onViewportChange?: (bounds: {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
    center: [number, number];
    zoom: number;
  }) => void;
  /** Al alejar zoom con selección activa (solo mapa completo) */
  onDismissSelection?: () => void;
  /** Clic en el fondo del mapa (fuera de marcadores) */
  onMapBackgroundClick?: () => void;
};

const SPAIN_CENTER: [number, number] = [40.4168, -3.7038];
const DEFAULT_ZOOM = 6;

const MARKER_BLUE = {
  color: "#0d1c32",
  fillColor: "#0d1c32",
};

const MARKER_GOLD = {
  color: "#775a19",
  fillColor: "#775a19",
};

const MARKER_MUTED = {
  color: "#5c6b7a",
  fillColor: "#94a3b8",
};

const BOUNDARY_STYLE = {
  color: "#775a19",
  weight: 2.5,
  fillColor: "#775a19",
  fillOpacity: 0.14,
};

const RADIUS_STYLE = {
  color: "#775a19",
  weight: 2,
  fillColor: "#775a19",
  fillOpacity: 0.1,
  dashArray: "8 6",
};

function markerPalette(marker: BufeteMapMarker, selected: boolean) {
  if (selected) return MARKER_GOLD;
  if (marker.verificado) return MARKER_BLUE;
  return MARKER_MUTED;
}

function buildDataKey(
  markers: BufeteMapMarker[],
  boundary: LocalityBoundary | null,
  searchRadius: MapSearchRadius | null,
): string {
  return [
    markers.map((m) => m.id).join(","),
    boundary?.type ?? "",
    searchRadius
      ? `${searchRadius.center[0]},${searchRadius.center[1]},${searchRadius.radiusKm}`
      : "",
  ].join("|");
}

/** Leaflet intenta cargar marker-icon.png por defecto; en Next.js la ruta falla. */
async function configureLeafletIcons(L: typeof import("leaflet")) {
  const iconModule = await import("leaflet/dist/images/marker-icon.png");
  const iconRetinaModule = await import("leaflet/dist/images/marker-icon-2x.png");
  const shadowModule = await import("leaflet/dist/images/marker-shadow.png");

  const iconUrl = (iconModule.default as { src: string }).src;
  const iconRetinaUrl = (iconRetinaModule.default as { src: string }).src;
  const shadowUrl = (shadowModule.default as { src: string }).src;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconUrl,
    iconRetinaUrl,
    shadowUrl,
  });
}

function isPolygonBoundary(boundary: LocalityBoundary): boolean {
  return boundary.type === "Polygon" || boundary.type === "MultiPolygon";
}

function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function tryExtendBounds(
  bounds: import("leaflet").LatLngBounds,
  lat: number,
  lng: number,
): boolean {
  if (!isValidLatLng(lat, lng)) return false;
  bounds.extend([lat, lng]);
  return bounds.isValid();
}

/** Evita invalidateSize/fitBounds si Leaflet ya destruyó el mapa o el contenedor salió del DOM. */
function isMapUsable(map: import("leaflet").Map | null): map is import("leaflet").Map {
  if (!map) return false;
  const container = map.getContainer?.();
  return Boolean(container?.isConnected);
}

function safeInvalidateSize(map: import("leaflet").Map | null): boolean {
  if (!isMapUsable(map)) return false;
  try {
    map.invalidateSize();
    return true;
  } catch {
    return false;
  }
}

/**
 * Mapa Leaflet + tiles OpenStreetMap (gratis, sin API key de Google).
 */
export function BufeteMarkersMap({
  markers,
  selectedId,
  onSelect,
  compact = false,
  fill = false,
  embedded = false,
  viewport = null,
  boundary = null,
  searchRadius = null,
  preserveViewport = false,
  onViewportChange,
  onDismissSelection,
  onMapBackgroundClick,
}: BufeteMarkersMapProps) {
  const { hasThirdPartyConsent } = useCookieConsent();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const overlayRef = useRef<import("leaflet").LayerGroup | null>(null);
  const markersRef = useRef<import("leaflet").LayerGroup | null>(null);
  const markerLayersRef = useRef<Map<number, import("leaflet").CircleMarker>>(new Map());
  const markersByIdRef = useRef<Map<number, BufeteMapMarker>>(new Map());
  const selectionZoomRef = useRef<number | null>(null);
  const lastDataKeyRef = useRef("");
  const selectedIdRef = useRef(selectedId);
  const pendingFrameRef = useRef(0);
  const onMapBackgroundClickRef = useRef(onMapBackgroundClick);
  const onViewportChangeRef = useRef(onViewportChange);
  const preserveViewportRef = useRef(preserveViewport);
  const [mapReady, setMapReady] = useState(false);
  const isCompactView = compact && !embedded;

  selectedIdRef.current = selectedId;
  onMapBackgroundClickRef.current = onMapBackgroundClick;
  onViewportChangeRef.current = onViewportChange;
  preserveViewportRef.current = preserveViewport;

  useEffect(() => {
    const byId = new Map<number, BufeteMapMarker>();
    for (const marker of markers) {
      byId.set(marker.id, marker);
    }
    markersByIdRef.current = byId;
  }, [markers]);

  const applyViewport = useCallback(
    (map: import("leaflet").Map) => {
      if (!isMapUsable(map)) return;
      if (viewport) {
        map.setView(viewport.center, viewport.zoom);
      } else {
        map.setView(SPAIN_CENTER, DEFAULT_ZOOM);
      }
      safeInvalidateSize(map);
    },
    [viewport],
  );

  const syncSelectionZoomRef = useCallback(
    (map: import("leaflet").Map) => {
      if (!isMapUsable(map)) return;
      if (selectedIdRef.current != null && !isCompactView) {
        selectionZoomRef.current = map.getZoom();
      } else if (!isCompactView) {
        selectionZoomRef.current = null;
      }
    },
    [isCompactView],
  );

  const updateMarkerSelection = useCallback(() => {
    const map = mapRef.current;
    if (!map || !isMapUsable(map) || markerLayersRef.current.size === 0) return;

    for (const [id, layer] of markerLayersRef.current) {
      const marker = markersByIdRef.current.get(id);
      if (!marker) continue;
      const isSelected = selectedIdRef.current === id;
      const palette = markerPalette(marker, isSelected);
      layer.setStyle({
        color: palette.color,
        fillColor: palette.fillColor,
        fillOpacity: 0.95,
        weight: 2,
      });
      layer.setRadius(isSelected ? (isCompactView ? 8 : 10) : isCompactView ? 6 : 7);
    }

    syncSelectionZoomRef(map);
  }, [isCompactView, syncSelectionZoomRef]);

  useEffect(() => {
    if (!hasThirdPartyConsent) return;

    let cancelled = false;

    async function init() {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      await configureLeafletIcons(L);

      if (cancelled || !containerRef.current || mapRef.current) {
        return;
      }

      const initialCenter = viewport?.center ?? SPAIN_CENTER;
      const initialZoom = viewport?.zoom ?? DEFAULT_ZOOM;
      const interactive = embedded || !compact;

      const map = L.map(containerRef.current, {
        scrollWheelZoom: interactive,
        dragging: interactive,
        touchZoom: interactive,
        doubleClickZoom: interactive,
        boxZoom: interactive,
        keyboard: interactive,
        zoomControl: false,
        attributionControl: embedded || !compact,
      }).setView(initialCenter, initialZoom);

      if (interactive) {
        L.control
          .zoom({ position: embedded || fill ? "bottomright" : "topright" })
          .addTo(map);
      }

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      mapRef.current = map;
      overlayRef.current = L.layerGroup().addTo(map);
      markersRef.current = L.layerGroup().addTo(map);
      setMapReady(true);
    }

    void init();

    return () => {
      cancelled = true;
      if (pendingFrameRef.current) {
        window.cancelAnimationFrame(pendingFrameRef.current);
        pendingFrameRef.current = 0;
      }
      mapRef.current?.remove();
      mapRef.current = null;
      overlayRef.current = null;
      markersRef.current = null;
      markerLayersRef.current.clear();
      lastDataKeyRef.current = "";
      setMapReady(false);
    };
  }, [compact, fill, embedded, hasThirdPartyConsent]);

  const renderMapLayers = useCallback(
    async (refit: boolean) => {
      const L = (await import("leaflet")).default;
      const map = mapRef.current;
      const overlay = overlayRef.current;
      const markerGroup = markersRef.current;
      if (!map || !overlay || !markerGroup) {
        return;
      }

      overlay.clearLayers();
      markerGroup.clearLayers();
      markerLayersRef.current.clear();

      const bounds = L.latLngBounds([]);
      let hasBounds = false;

      if (searchRadius && isValidLatLng(searchRadius.center[0], searchRadius.center[1])) {
        const circle = L.circle(searchRadius.center, {
          radius: searchRadius.radiusKm * 1000,
          ...RADIUS_STYLE,
        });
        circle.addTo(overlay);
        const circleBounds = circle.getBounds();
        if (circleBounds.isValid()) {
          bounds.extend(circleBounds);
          hasBounds = bounds.isValid();
        }
      }

      if (boundary && isPolygonBoundary(boundary) && boundary.coordinates != null) {
        try {
          const geoLayer = L.geoJSON(
            { type: boundary.type, coordinates: boundary.coordinates } as GeoJsonObject,
            {
              style: BOUNDARY_STYLE,
              filter: (feature) => {
                const type = feature.geometry?.type;
                return type === "Polygon" || type === "MultiPolygon";
              },
            },
          );
          geoLayer.addTo(overlay);
          const layerBounds = geoLayer.getBounds();
          if (layerBounds.isValid()) {
            bounds.extend(layerBounds);
            hasBounds = bounds.isValid();
          }
        } catch {
          // Geometría inválida: ignoramos el contorno sin romper el mapa
        }
      }

      for (const m of markers) {
        if (m.latitud == null || m.longitud == null) continue;
        if (!isValidLatLng(m.latitud, m.longitud)) continue;
        const latLng: [number, number] = [m.latitud, m.longitud];
        tryExtendBounds(bounds, m.latitud, m.longitud);
        hasBounds = bounds.isValid();
        const isSelected = selectedIdRef.current === m.id;
        const palette = markerPalette(m, isSelected);
        const marker = L.circleMarker(latLng, {
          radius: isSelected ? (isCompactView ? 8 : 10) : isCompactView ? 6 : 7,
          color: palette.color,
          fillColor: palette.fillColor,
          fillOpacity: 0.95,
          weight: 2,
        });
        marker.on("click", (event) => {
          L.DomEvent.stopPropagation(event);
          onSelect(m.id);
        });
        marker.addTo(markerGroup);
        markerLayersRef.current.set(m.id, marker);
      }

      const padding: [number, number] = embedded
        ? [20, 20]
        : isCompactView
          ? [16, 16]
          : fill
            ? [80, 80]
            : [40, 40];
      const maxZoom = embedded ? 16 : isCompactView ? 12 : fill ? 14 : 13;
      const canFitBounds = hasBounds && bounds.isValid();

      if (refit) {
        if (canFitBounds) {
          if (!isMapUsable(map)) return;
          map.fitBounds(bounds, { padding, maxZoom });
          if (pendingFrameRef.current) {
            window.cancelAnimationFrame(pendingFrameRef.current);
          }
          pendingFrameRef.current = window.requestAnimationFrame(() => {
            pendingFrameRef.current = 0;
            const currentMap = mapRef.current;
            if (currentMap !== map || !isMapUsable(currentMap)) return;
            if (!safeInvalidateSize(currentMap)) return;
            if (bounds.isValid()) {
              currentMap.fitBounds(bounds, { padding, maxZoom });
            }
            syncSelectionZoomRef(currentMap);
          });
        } else {
          applyViewport(map);
          syncSelectionZoomRef(map);
        }
      } else {
        syncSelectionZoomRef(map);
      }
    },
    [markers, onSelect, embedded, isCompactView, fill, applyViewport, boundary, searchRadius, syncSelectionZoomRef],
  );

  useEffect(() => {
    if (!mapReady) return;

      const dataKey = buildDataKey(markers, boundary, searchRadius);
    const shouldRefit =
      !preserveViewport && dataKey !== lastDataKeyRef.current;
    lastDataKeyRef.current = dataKey;

    void renderMapLayers(shouldRefit);
  }, [mapReady, markers, boundary, searchRadius, preserveViewport, renderMapLayers]);

  useEffect(() => {
    if (!mapReady) return;
    updateMarkerSelection();
  }, [mapReady, selectedId, updateMarkerSelection]);

  useEffect(() => {
    if (!mapReady || isCompactView || !viewport || preserveViewport) return;
    const map = mapRef.current;
    if (!map || markers.length > 0) return;
    applyViewport(map);
  }, [mapReady, isCompactView, viewport, markers.length, preserveViewport, applyViewport]);

  useEffect(() => {
    if (!mapReady || isCompactView || !onViewportChange) return;
    const map = mapRef.current;
    if (!map) return;

    let timer = 0;
    const emitBounds = () => {
      if (!isMapUsable(map)) return;
      const bounds = map.getBounds();
      if (!bounds.isValid()) return;
      const center = map.getCenter();
      onViewportChangeRef.current?.({
        minLat: bounds.getSouth(),
        maxLat: bounds.getNorth(),
        minLng: bounds.getWest(),
        maxLng: bounds.getEast(),
        center: [center.lat, center.lng],
        zoom: map.getZoom(),
      });
    };

    const onMoveEnd = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(emitBounds, 350);
    };

    map.on("moveend", onMoveEnd);
    map.on("zoomend", onMoveEnd);
    // Primera carga del viewport visible
    emitBounds();

    return () => {
      window.clearTimeout(timer);
      map.off("moveend", onMoveEnd);
      map.off("zoomend", onMoveEnd);
    };
  }, [mapReady, isCompactView, onViewportChange]);

  useEffect(() => {
    if (!mapReady || isCompactView) return;
    const map = mapRef.current;
    if (!map) return;

    const onZoomEnd = () => {
      const selectionZoom = selectionZoomRef.current;
      if (selectionZoom == null || selectedIdRef.current == null) return;
      if (map.getZoom() < selectionZoom) {
        selectionZoomRef.current = null;
        onDismissSelection?.();
      }
    };

    map.on("zoomend", onZoomEnd);
    return () => {
      map.off("zoomend", onZoomEnd);
    };
  }, [mapReady, isCompactView, onDismissSelection]);

  useEffect(() => {
    if (!mapReady || isCompactView) return;
    const map = mapRef.current;
    if (!map) return;

    const onMapClick = () => {
      onMapBackgroundClickRef.current?.();
    };
    map.on("click", onMapClick);
    return () => {
      map.off("click", onMapClick);
    };
  }, [mapReady, isCompactView]);

  useEffect(() => {
    if (!mapReady || !(fill || embedded)) return;
    const container = containerRef.current;
    const map = mapRef.current;
    if (!container || !map) return;

    const observer = new ResizeObserver(() => {
      const currentMap = mapRef.current;
      if (!isMapUsable(currentMap)) return;
      safeInvalidateSize(currentMap);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [mapReady, fill, embedded]);

  useEffect(() => {
    if (!mapReady || !embedded) return;
    const map = mapRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => safeInvalidateSize(map), 100);
    return () => window.clearTimeout(timer);
  }, [mapReady, embedded, viewport]);

  useEffect(() => {
    if (!isCompactView || !mapReady) return;
    const map = mapRef.current;
    if (!map) return;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        safeInvalidateSize(mapRef.current);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [isCompactView, mapReady]);

  if (!hasThirdPartyConsent) {
    return <MapConsentPlaceholder compact={isCompactView} fill={fill} embedded={embedded} />;
  }

  return (
    <div
      ref={containerRef}
      className={
        fill
          ? "absolute inset-0 h-full w-full bg-surface-container-low"
          : embedded
            ? "relative z-0 h-full w-full overflow-hidden"
            : compact
              ? "h-full min-h-40 w-full bg-surface-container-low"
              : "h-full min-h-70 w-full rounded-xl border border-outline-variant bg-surface-container-low sm:min-h-90 lg:min-h-120"
      }
      aria-label="Mapa de despachos"
    />
  );
}
