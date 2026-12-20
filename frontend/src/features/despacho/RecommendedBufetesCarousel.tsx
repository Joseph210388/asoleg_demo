"use client";

import { resolveApiMediaUrl } from "@/features/media/media-url";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getBufeteDetailPath } from "@/features/bufetes/bufete-routes";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { fetchRecommendedBufetes } from "@/features/despacho/services/bufete-detail.service";
import { DEFAULT_BUFETE_IMAGE_URL } from "@/features/landing/assets/landing-media";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import { useI18n } from "@/i18n/I18nProvider";
import type { BufeteRecommendation } from "@/models/bufete.model";

type RecommendedBufetesCarouselProps = {
  /** Despacho que se está viendo; no se recomienda a sí mismo. */
  bufeteRef: string;
};

/** Carrusel de otros despachos de la misma ciudad o provincia. Sin datos, no pinta nada. */
export function RecommendedBufetesCarousel({ bufeteRef }: RecommendedBufetesCarouselProps) {
  const { locale, dictionary } = useI18n();
  const { bufeteDetail: t } = dictionary;
  const [items, setItems] = useState<BufeteRecommendation[]>([]);
  const [area, setArea] = useState<{ ciudad: string | null }>({ ciudad: null });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const scrollerRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    let active = true;
    fetchRecommendedBufetes(bufeteRef, locale)
      .then((data) => {
        if (!active) return;
        setItems(data.items);
        setArea({ ciudad: data.ciudad });
      })
      .catch(() => {
        if (active) setItems([]);
      });
    return () => {
      active = false;
    };
  }, [bufeteRef, locale]);

  /** Activa o desactiva las flechas según la posición del desplazamiento. */
  const updateScrollButtons = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    setCanScrollPrev(scroller.scrollLeft > 4);
    setCanScrollNext(scroller.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [updateScrollButtons]);

  /** Al montar la fila (cuando llegan los datos) se calcula el estado inicial de las flechas. */
  const attachScroller = useCallback(
    (element: HTMLUListElement | null) => {
      scrollerRef.current = element;
      if (element) requestAnimationFrame(updateScrollButtons);
    },
    [updateScrollButtons],
  );

  if (items.length === 0) return null;

  const scrollByPage = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollBy({ left: direction * scroller.clientWidth * 0.8, behavior: "smooth" });
  };

  const title = area.ciudad
    ? t.recommendedTitleIn.replace("{ciudad}", area.ciudad)
    : t.recommendedTitle;
  const seeAllHref = area.ciudad
    ? `/busqueda?ubicacion=${encodeURIComponent(area.ciudad)}`
    : "/busqueda";

  return (
    <section
      aria-labelledby="bufete-recommended-title"
      className="border-t border-outline-variant/40 bg-surface-container-lowest py-10 sm:py-12"
    >
      <div className="mx-auto flex w-full max-w-max-width flex-wrap items-end justify-between gap-4 px-margin">
        <SectionTitle id="bufete-recommended-title">{title}</SectionTitle>
        <div className="flex items-center gap-3">
          <Link
            href={seeAllHref}
            className="asoleg-icon-text mr-1 text-body-sm font-semibold text-primary"
          >
            <span className="asoleg-icon-text__label">{t.seeAll}</span>
          </Link>
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            disabled={!canScrollPrev}
            aria-label={t.previousFirms}
            className="inline-flex size-11 items-center justify-center rounded-full border border-outline-variant bg-surface text-on-surface transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
          >
            <MaterialIcon name="chevron_left" />
          </button>
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            disabled={!canScrollNext}
            aria-label={t.nextFirms}
            className="inline-flex size-11 items-center justify-center rounded-full border border-outline-variant bg-surface text-on-surface transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
          >
            <MaterialIcon name="chevron_right" />
          </button>
        </div>
      </div>

      {/* Fila con scroll-snap: sin barra visible, se mueve con el dedo, la rueda o los botones */}
      <ul
        ref={attachScroller}
        onScroll={updateScrollButtons}
        aria-labelledby="bufete-recommended-title"
        className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-margin pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const locality = [item.ciudad, item.provincia].filter(Boolean).join(", ");
          return (
            <li key={item.id} className="w-[272px] shrink-0 snap-start">
              <Link
                href={getBufeteDetailPath(item.ref)}
                className="flex h-full flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-video w-full bg-surface-container-high">
                  <Image
                    src={resolveApiMediaUrl(item.logoUrl) ?? DEFAULT_BUFETE_IMAGE_URL}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="272px"
                  />
                  {item.verificado ? (
                    <VerifiedBadge className="absolute top-3 left-3 shadow-sm" />
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <p className="line-clamp-2 font-medium text-primary">{item.nombre}</p>
                  {locality ? (
                    <p className="text-body-sm text-on-surface-variant">{locality}</p>
                  ) : null}
                  {item.categoriaNombre ? (
                    <span className="mt-auto inline-flex w-max max-w-full rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-0.5 text-body-sm text-on-surface">
                      <span className="truncate">{item.categoriaNombre}</span>
                    </span>
                  ) : null}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
