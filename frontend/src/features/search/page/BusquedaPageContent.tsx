"use client";

import { useSearchParams } from "next/navigation";
import { BusquedaResultsView } from "@/features/search/page/BusquedaResultsView";

function parseCoord(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function BusquedaPageContent() {
  const searchParams = useSearchParams();
  const ubicacion = searchParams.get("ubicacion") ?? "";
  const categoriaRaw = searchParams.get("categoria");
  const initialCategoriaId = categoriaRaw ? Number(categoriaRaw) : null;
  const initialLat = parseCoord(searchParams.get("lat"));
  const initialLng = parseCoord(searchParams.get("lng"));
  const initialMapBrowse = searchParams.get("map") === "1";

  return (
    <BusquedaResultsView
      initialUbicacion={ubicacion}
      initialCategoriaId={
        initialCategoriaId && !Number.isNaN(initialCategoriaId)
          ? initialCategoriaId
          : null
      }
      initialLat={initialLat}
      initialLng={initialLng}
      initialMapBrowse={initialMapBrowse}
    />
  );
}
