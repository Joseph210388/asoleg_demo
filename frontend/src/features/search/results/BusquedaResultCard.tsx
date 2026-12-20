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
import type { BufeteMapMarker } from "@/models/bufete.model";

type BusquedaResultCardProps = {
  marker: BufeteMapMarker;
  selected: boolean;
  favoriteLabel: string;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  variant?: "default" | "compact";
};

export function BusquedaResultCard({
  marker,
  selected,
  favoriteLabel,
  isFavorite,
  onToggleFavorite,
  variant = "default",
}: BusquedaResultCardProps) {
  const address = [marker.direccion, marker.ciudad, marker.provincia]
    .filter(Boolean)
    .join(" · ");
  const imageUrl = resolveApiMediaUrl(marker.logoUrl) ?? DEFAULT_BUFETE_IMAGE_URL;
  const detailHref = getBufeteDetailPath(marker.ref);

  const handleFavoriteClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onToggleFavorite(marker.id);
  };

  if (variant === "compact") {
    return (
      <div
        className={`relative flex w-full gap-3 border-b border-outline-variant/40 px-3 py-3 transition-colors hover:bg-surface-container-low ${
          selected ? "bg-primary-container/15" : "bg-surface-container-lowest"
        }`}
      >
        <Link
          href={detailHref}
          className="flex min-w-0 flex-1 gap-3 text-left after:absolute after:inset-0 after:content-['']"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-container-low">
            <Image
              src={imageUrl}
              alt=""
              fill
              className="object-cover"
              sizes="56px"
            />
          </div>
          <div className="min-w-0 flex-1 pr-9 max-md:self-center">
            <p className="font-body-md font-medium text-primary group-hover:underline">
              <span className="inline-flex max-w-full flex-wrap items-center gap-1.5">
                <span className="max-w-full truncate">{marker.nombre}</span>
                {marker.verificado ? <VerifiedBadge /> : null}
                <PlanInsignia tier={marker.planTier} />
              </span>
            </p>
            {marker.categoriaNombre ? (
              <CategoryLabel
                name={marker.categoriaNombre}
                all={marker.categorias}
                className="mt-0.5 text-body-sm text-on-surface-variant"
              />
            ) : null}
            <p className="mt-0.5 line-clamp-2 text-body-sm text-on-surface-variant max-md:hidden">{address}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={handleFavoriteClick}
          className={`relative z-10 inline-flex size-9 shrink-0 items-center justify-center self-start rounded-full max-md:self-center transition-colors hover:bg-surface-container-low ${
            isFavorite ? "text-error" : "text-on-surface-variant"
          }`}
          aria-label={favoriteLabel}
          aria-pressed={isFavorite}
        >
          <FavoriteHeartIcon filled={isFavorite} className="size-6" />
        </button>
      </div>
    );
  }

  return (
    <article
      className={`group relative overflow-hidden rounded-xl border bg-surface-container-lowest transition-colors hover:border-primary/40 ${
        selected ? "border-primary" : "border-outline-variant"
      }`}
    >
      <Link
        href={detailHref}
        className="flex w-full flex-col gap-3 p-3 after:absolute after:inset-0 after:content-[''] sm:flex-row sm:items-start sm:gap-6 sm:p-5"
      >
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-surface-container-low sm:h-36 sm:max-w-[220px] md:h-40 md:max-lg:h-48 md:max-lg:max-w-xs">
          <Image
            src={imageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 220px"
          />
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
        onClick={handleFavoriteClick}
        className={`absolute top-3 right-3 z-10 inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-surface-container-low sm:top-5 sm:right-5 ${
          isFavorite ? "text-error" : "text-on-surface-variant"
        }`}
        aria-label={favoriteLabel}
        aria-pressed={isFavorite}
      >
        <FavoriteHeartIcon filled={isFavorite} className="size-7" />
      </button>
    </article>
  );
}
