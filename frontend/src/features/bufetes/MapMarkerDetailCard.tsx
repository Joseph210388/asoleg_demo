"use client";

import { resolveApiMediaUrl } from "@/features/media/media-url";
import { CategoryLabel } from "@/features/bufetes/CategoryLabel";
import Image from "next/image";
import Link from "next/link";
import { FavoriteHeartIcon } from "@/components/ui/FavoriteHeartIcon";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { DEFAULT_BUFETE_IMAGE_URL } from "@/features/landing/assets/landing-media";
import { getBufeteDetailPath } from "@/features/bufetes/bufete-routes";
import type { MapPopupLabels } from "@/features/bufetes/map-marker-popup";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import type { BufeteMapMarker } from "@/models/bufete.model";

const actionClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-2 text-sm font-semibold transition-colors";

type MapMarkerDetailCardProps = {
  marker: BufeteMapMarker;
  labels: MapPopupLabels;
  isFavorite: boolean;
  onContact: (marker: BufeteMapMarker) => void;
  onPhone: (marker: BufeteMapMarker) => void;
  onFavorite: (marker: BufeteMapMarker) => void;
};

export function MapMarkerDetailCard({
  marker,
  labels,
  isFavorite,
  onContact,
  onPhone,
  onFavorite,
}: MapMarkerDetailCardProps) {
  const imageUrl = resolveApiMediaUrl(marker.logoUrl) ?? DEFAULT_BUFETE_IMAGE_URL;
  const category = marker.categoriaNombre || labels.noCategory;
  const detailHref = getBufeteDetailPath(marker.ref);

  return (
    <article className="w-[min(20rem,92vw)] overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface-container-lowest shadow-lg">
      <div className="relative">
        <Link
          href={detailHref}
          className="relative block aspect-16/10 bg-surface-container-low"
          aria-label={marker.nombre}
        >
          <Image
            src={imageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 480px) 92vw, 20rem"
          />
        </Link>
        {/* Etiqueta y corazón van fuera del enlace para no anidar controles */}
        {marker.verificado ? (
          <VerifiedBadge className="pointer-events-none absolute top-3 left-3 shadow-sm" />
        ) : null}
        <button
          type="button"
          className={`absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-surface-container-lowest shadow-md transition-transform hover:scale-105 ${
            isFavorite ? "text-error" : "text-on-surface"
          }`}
          onClick={() => onFavorite(marker)}
          aria-pressed={isFavorite}
          aria-label={labels.favorite}
        >
          <FavoriteHeartIcon filled={isFavorite} className="size-5" />
        </button>
      </div>
      <div className="flex flex-col items-start gap-1.5 p-3">
        <CategoryLabel
          name={category}
          all={marker.categorias}
          className="rounded-md bg-primary-fixed/50 px-2.5 py-0.5 text-xs font-semibold text-primary-container"
        />
        <Link
          href={detailHref}
          className="font-sans text-sm leading-snug font-bold text-on-surface hover:underline"
        >
          {marker.nombre}
        </Link>
        <div className="mt-1 grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            className={`${actionClass} border-primary-container bg-primary-container text-on-primary hover:bg-primary-container/90`}
            onClick={() => onContact(marker)}
          >
            <MaterialIcon name="chat_bubble" className="text-base" />
            {labels.contact}
          </button>
          <button
            type="button"
            className={`${actionClass} border-outline-variant text-on-surface hover:bg-surface-container-low`}
            onClick={() => onPhone(marker)}
          >
            <MaterialIcon name="call" className="text-base" />
            {labels.viewPhone}
          </button>
        </div>
      </div>
    </article>
  );
}
