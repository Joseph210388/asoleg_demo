"use client";

import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import { resolveApiMediaUrl } from "@/features/media/media-url";
import { CategoryLabel } from "@/features/bufetes/CategoryLabel";
import Image from "next/image";
import Link from "next/link";
import { FavoriteHeartIcon } from "@/components/ui/FavoriteHeartIcon";
import { PlanInsignia } from "@/components/ui/PlanInsigniaIcon";
import { DEFAULT_BUFETE_IMAGE_URL } from "@/features/landing/assets/landing-media";
import { getBufeteDetailPath } from "@/features/bufetes/bufete-routes";
import { MapSnapshotThumbnail } from "@/features/bufetes/MapSnapshotThumbnail";
import type { BufeteMapMarker } from "@/models/bufete.model";

type FavoritoResultCardProps = {
  marker: BufeteMapMarker;
  selected: boolean;
  removeLabel: string;
  onRemoveFavorite: (id: number) => void;
};

export function FavoritoResultCard({
  marker,
  selected,
  removeLabel,
  onRemoveFavorite,
}: FavoritoResultCardProps) {
  const address = [marker.direccion, marker.ciudad, marker.provincia]
    .filter(Boolean)
    .join(" · ");
  const imageUrl = resolveApiMediaUrl(marker.logoUrl) ?? DEFAULT_BUFETE_IMAGE_URL;
  const coords =
    marker.latitud != null && marker.longitud != null
      ? { lat: marker.latitud, lng: marker.longitud }
      : null;
  const detailHref = getBufeteDetailPath(marker.ref);

  const handleRemoveClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onRemoveFavorite(marker.id);
  };

  return (
    <article
      className={`group relative overflow-hidden rounded-xl border bg-surface-container-lowest transition-colors hover:border-primary/40 ${
        selected ? "border-primary" : "border-outline-variant"
      }`}
    >
      <Link
        href={detailHref}
        className="flex w-full flex-col gap-3 p-3 after:absolute after:inset-0 after:content-[''] sm:flex-row sm:items-start sm:gap-4 sm:p-4"
      >
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-surface-container-low sm:h-32 sm:max-w-[200px] md:h-36">
          {/* Con coordenadas se muestra dónde está el despacho; sin ellas, la imagen de siempre */}
          {coords ? (
            <MapSnapshotThumbnail lat={coords.lat} lng={coords.lng} />
          ) : (
            <Image
              src={imageUrl}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 200px"
            />
          )}
        </div>
        <div className="relative min-w-0 flex-1 pr-11">
          <h2 className="font-headline-sm text-headline-sm text-primary group-hover:underline">
            <span className="inline-flex max-w-full flex-wrap items-center gap-2">
              <span>{marker.nombre}</span>
              {marker.verificado ? <VerifiedBadge /> : null}
              <PlanInsignia tier={marker.planTier} />
            </span>
          </h2>
          {marker.categoriaNombre ? (
            <CategoryLabel
              name={marker.categoriaNombre}
              all={marker.categorias}
              className="mt-1 text-body-sm text-on-surface-variant"
            />
          ) : null}
          <p className="mt-2 text-body-md text-on-surface-variant">{address}</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-body-sm text-on-surface-variant">
            <li className="capitalize">{marker.modalidad}</li>
          </ul>
        </div>
      </Link>
      <button
        type="button"
        onClick={handleRemoveClick}
        className="absolute top-3 right-3 z-10 inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-surface-container-low sm:top-4 sm:right-4"
        aria-label={removeLabel}
      >
        <FavoriteHeartIcon filled className="size-7 text-error" />
      </button>
    </article>
  );
}
