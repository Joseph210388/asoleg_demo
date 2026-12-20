"use client";

import { useEffect, useRef } from "react";

export type MapPoint = { latitude: number; longitude: number };

const SPAIN_CENTER: [number, number] = [40.4168, -3.7038];

type FirmLocationPickerProps = {
  point: MapPoint | null;
  /** Sin él, el mapa es de solo lectura */
  onPick?: (point: MapPoint) => void;
  /** Alto del mapa */
  className?: string;
};

/** Mapa para marcar dónde está el despacho: clic o arrastrando el marcador. */
export function FirmLocationPicker({ point, onPick, className = "h-64" }: FirmLocationPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const moveRef = useRef<((point: MapPoint | null) => void) | null>(null);
  // Refs para no recrear el mapa cada vez que cambian el punto o la función
  const pointRef = useRef(point);
  const pickRef = useRef(onPick);
  useEffect(() => {
    pickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    let disposed = false;
    let remove: (() => void) | undefined;

    void (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (disposed || !containerRef.current) return;

      const map = L.map(containerRef.current).setView(SPAIN_CENTER, 5);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      let marker: import("leaflet").Marker | null = null;
      // Marcador dibujado con CSS: no depende de las imágenes de Leaflet, que el empaquetador no resuelve
      const icon = L.divIcon({
        className: "",
        html: '<span class="block size-6 rounded-full border-4 border-surface-container-lowest bg-secondary shadow-md"></span>',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const pick = ({ lat, lng }: { lat: number; lng: number }) => pickRef.current?.({ latitude: lat, longitude: lng });

      const place = (position: import("leaflet").LatLng) => {
        if (marker) {
          marker.setLatLng(position);
          return;
        }
        marker = L.marker(position, { icon, draggable: Boolean(pickRef.current) }).addTo(map);
        marker.on("dragend", () => pick(marker!.getLatLng()));
      };

      moveRef.current = (next) => {
        if (!next) return;
        const position = L.latLng(next.latitude, next.longitude);
        // Si el marcador ya está ahí (clic o arrastre), no se toca el zoom que ha elegido el usuario
        if (marker?.getLatLng().equals(position)) return;
        place(position);
        map.setView(position, 16);
      };
      moveRef.current(pointRef.current);
      map.on("click", (event) => {
        if (!pickRef.current) return;
        place(event.latlng);
        pick(event.latlng);
      });
      // Leaflet solo vigila la ventana: si el hueco cambia por el formulario, quedarían zonas sin pintar
      const observer = new ResizeObserver(() => map.invalidateSize());
      observer.observe(containerRef.current);
      remove = () => {
        observer.disconnect();
        map.remove();
      };
    })();

    return () => {
      disposed = true;
      moveRef.current = null;
      remove?.();
    };
  }, []);

  useEffect(() => {
    pointRef.current = point;
    moveRef.current?.(point);
  }, [point]);

  // z-0 para que las capas de Leaflet no tapen menús ni diálogos
  return <div ref={containerRef} className={`relative z-0 w-full overflow-hidden rounded-lg bg-surface-container ${className}`} />;
}
