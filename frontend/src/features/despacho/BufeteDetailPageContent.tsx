"use client";

import { resolveApiMediaUrl } from "@/features/media/media-url";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FavoriteHeartIcon } from "@/components/ui/FavoriteHeartIcon";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PhotoArrows } from "@/components/ui/PhotoArrows";
import { PlanInsignia } from "@/components/ui/PlanInsigniaIcon";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getClienteToken } from "@/features/auth/cliente/cliente-session";
import { FirmContactForm } from "@/features/chat/FirmContactForm";
import { chatService, type ChatArea } from "@/features/chat/chat.service";
import { BufeteMarkersMap } from "@/features/bufetes/BufeteMarkersMap";
import { getBufeteDetailPath } from "@/features/bufetes/bufete-routes";
import { MapSnapshotThumbnail } from "@/features/bufetes/MapSnapshotThumbnail";
import { FirmLawyersSection } from "@/features/despacho/FirmLawyersSection";
import { useCookieConsent } from "@/features/legal/CookieConsentProvider";
import { RecommendedBufetesCarousel } from "@/features/despacho/RecommendedBufetesCarousel";
import { DEFAULT_BUFETE_IMAGE_URL } from "@/features/landing/assets/landing-media";
import { fetchBufeteDetail, recordFirmView } from "@/features/despacho/services/bufete-detail.service";
import { shouldRecord } from "@/features/analytics/should-record";
import {
  getFavoriteBufeteIds,
  subscribeFavoriteBufetes,
} from "@/features/bufetes/bufete-favorites";
import { useBufeteFavoriteToggle } from "@/features/bufetes/useBufeteFavoriteToggle";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import { useI18n } from "@/i18n/I18nProvider";
import type { BufeteMapMarker, BufetePublicDetail } from "@/models/bufete.model";

/** Traduce el valor guardado ("presencial" | "online" | "ambas") a un texto legible para el cliente. */
function getModalityLabel(
  modalidad: string,
  labels: Record<string, string>,
): string {
  if (modalidad === "online") return labels.modalityOnline;
  if (modalidad === "ambas") return labels.modalityAmbas;
  return labels.modalityPresencial;
}

/** Marca la diapositiva del mapa dentro de la galería, detrás de las fotos. */
const MAP_SLIDE = "map";

type BufeteDetailPageContentProps = {
  bufeteRef: string;
};

/** Estilo de los botones secundarios: teléfono (lateral y barra móvil) y web. */
const secondaryButtonClass =
  "asoleg-icon-row min-h-12 justify-center rounded-lg border border-primary-container/40 bg-surface-container-lowest px-4 py-3 text-sm font-semibold text-primary transition-colors hover:border-primary-container hover:bg-surface-container-low";

function hasMapCoordinates(bufete: BufetePublicDetail): boolean {
  return bufete.latitud != null && bufete.longitud != null;
}

export function BufeteDetailPageContent({ bufeteRef }: BufeteDetailPageContentProps) {
  const router = useRouter();
  const { locale, dictionary } = useI18n();
  const { bufeteDetail: t, common, search } = dictionary;

  const [bufete, setBufete] = useState<BufetePublicDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [clienteLoggedIn, setClienteLoggedIn] = useState(false);
  // Áreas sobre las que se puede escribir; vacío si el plan del despacho no incluye mensajes
  const [chatAreas, setChatAreas] = useState<ChatArea[]>([]);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const mapSectionRef = useRef<HTMLDivElement | null>(null);
  const { hasThirdPartyConsent } = useCookieConsent();

  const reloadFavoriteIds = useCallback(() => {
    setFavoriteIds(getFavoriteBufeteIds());
  }, []);

  useEffect(() => {
    reloadFavoriteIds();
    return subscribeFavoriteBufetes(reloadFavoriteIds);
  }, [reloadFavoriteIds]);

  useEffect(() => {
    const syncSession = () => setClienteLoggedIn(Boolean(getClienteToken()));
    syncSession();
    window.addEventListener("storage", syncSession);
    window.addEventListener("asoleg-cliente-session", syncSession);
    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener("asoleg-cliente-session", syncSession);
    };
  }, []);

  useEffect(() => {
    let active = true;
    chatService
      .areas(bufeteRef, locale)
      .then((data) => active && setChatAreas(data.areas))
      .catch(() => active && setChatAreas([]));
    return () => {
      active = false;
    };
  }, [bufeteRef, locale]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchBufeteDetail(bufeteRef, locale);
        if (cancelled) return;
        setBufete(data);
        if (shouldRecord(`view.${data.ref}`)) recordFirmView(data.ref);
        // Un enlace con el nombre antiguo funciona igual; la barra pasa a enseñar el actual
        if (data.ref !== bufeteRef) window.history.replaceState(null, "", getBufeteDetailPath(data.ref));
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error && err.message === "not-found"
            ? t.notFound
            : err instanceof Error && err.message === "missing-api"
              ? search.missingApi
              : err instanceof Error && err.message === "load-error"
                ? t.loadError
                : t.connectionError;
        setError(message);
        setBufete(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    bufeteRef,
    locale,
    search.missingApi,
    t.connectionError,
    t.loadError,
    t.notFound,
  ]);

  const favoriteMessages = useMemo(
    () => ({
      addedToast: search.favoriteAddedToast,
      removedToast: search.favoriteRemovedToast,
      confirmTitle: search.confirmRemoveFavoriteTitle,
      confirmMessage: search.confirmRemoveFavorite,
      confirmLabel: search.confirmRemoveFavoriteAction,
    }),
    [search],
  );

  const { requestToggle, confirmDialogProps } = useBufeteFavoriteToggle({
    favoriteIds,
    setFavoriteIds,
    clienteLoggedIn,
    onRequireLogin: () => router.push("/cliente"),
    messages: favoriteMessages,
  });

  const isFavorite = bufete ? favoriteIds.includes(bufete.id) : false;

  const localityLabel = bufete
    ? [bufete.ciudad, bufete.provincia].filter(Boolean).join(", ")
    : "";

  const fullAddress = bufete
    ? [bufete.direccion, bufete.ciudad, bufete.provincia].filter(Boolean).join(" · ")
    : "";

  const [chosenPhoto, setChosenPhoto] = useState("");
  const mapMarker = useMemo<BufeteMapMarker | null>(() => {
    if (!bufete) return null;
    return {
      id: bufete.id,
      ref: bufete.ref,
      nombre: bufete.nombre,
      ciudad: bufete.ciudad,
      provincia: bufete.provincia,
      direccion: bufete.direccion,
      latitud: bufete.latitud,
      longitud: bufete.longitud,
      verificado: bufete.verificado,
      modalidad: bufete.modalidad,
      verificadoAt: bufete.verificadoAt,
      logoUrl: bufete.logoUrl,
      categoriaNombre: bufete.categoriaNombre,
      telefono: bufete.telefono,
      emailContacto: bufete.emailContacto,
    };
  }, [bufete]);

  const mapViewport = useMemo(() => {
    if (!bufete || !hasMapCoordinates(bufete)) return null;
    return {
      center: [bufete.latitud!, bufete.longitud!] as [number, number],
      zoom: 16,
    };
  }, [bufete]);

  const handleSendInquiry = () => {
    if (!clienteLoggedIn) {
      router.push("/cliente");
      return;
    }
    const email = bufete?.emailContacto?.trim();
    if (!email) return;
    const subject = encodeURIComponent(`${t.inquirySubject} — ${bufete?.nombre ?? ""}`);
    window.location.href = `mailto:${email}?subject=${subject}`;
  };

  const handlePhone = () => {
    if (!clienteLoggedIn) {
      router.push("/cliente");
      return;
    }
    const phone = bufete?.telefono?.trim();
    if (phone) window.location.href = `tel:${phone}`;
  };

  const scrollToMap = () => {
    mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: bufete?.nombre, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareFeedback(t.shareCopied);
    } catch {
      setShareFeedback(null);
    }
  };

  useEffect(() => {
    if (!shareFeedback) return;
    const timer = window.setTimeout(() => setShareFeedback(null), 2500);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  if (loading) {
    return (
      <p className="px-margin py-16 text-center text-body-md text-on-surface-variant">
        {common.loading}
      </p>
    );
  }

  if (error || !bufete) {
    return (
      <div className="mx-auto w-full max-w-max-width px-margin py-16 text-center">
        <p className="text-body-md text-on-surface-variant">{error ?? t.notFound}</p>
        <Link
          href="/busqueda"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-primary-container px-6 py-2.5 text-body-sm font-semibold text-on-primary hover:opacity-90"
        >
          {t.backToSearch}
        </Link>
      </div>
    );
  }

  const photos = (bufete.fotos ?? []).map((url) => resolveApiMediaUrl(url) ?? url);
  // Sin fotos se enseña el logo o la imagen genérica
  const images = photos.length > 0 ? photos : [resolveApiMediaUrl(bufete.logoUrl) ?? DEFAULT_BUFETE_IMAGE_URL];
  const slides = mapViewport ? [...images, MAP_SLIDE] : images;
  // La elegida en las miniaturas o con las flechas; si no, la portada
  const currentSlide = slides.includes(chosenPhoto) ? chosenPhoto : slides[0];
  // Tras la última vuelve la primera
  const stepSlide = (step: -1 | 1) => setChosenPhoto(slides[(slides.indexOf(currentSlide) + step + slides.length) % slides.length]);
  // Sin permiso para servicios externos no se piden las imágenes del mapa
  const renderMapSlide = (radius: number, iconClass: string) =>
    mapViewport && hasThirdPartyConsent ? (
      <MapSnapshotThumbnail lat={mapViewport.center[0]} lng={mapViewport.center[1]} radius={radius} />
    ) : (
      <MaterialIcon name="location_on" className={iconClass} />
    );
  const referenceCode = `ASO-${bufete.ref.slice(-8).toUpperCase()}`;
  const modalityLabel = getModalityLabel(bufete.modalidad, t);
  const hasPhone = Boolean(bufete.telefono?.trim());
  const hasEmail = Boolean(bufete.emailContacto?.trim());
  // Escribir desde la ficha es de los planes de pago; todos conservan llamada y correo
  const canMessage = chatAreas.length > 0;
  // Sin ningún botón sobran el aviso legal y la barra fija, que quedaría vacía
  const hasContactActions = canMessage || hasEmail || hasPhone;

  return (
    <>
      <article className="w-full bg-surface pb-28 sm:pb-16 lg:pb-16">
        <div className="border-b border-outline-variant/40 bg-surface-container-lowest">
          <nav
            aria-label="Breadcrumb"
            className="mx-auto flex w-full max-w-max-width flex-wrap items-center gap-2 px-margin py-3 text-body-sm text-on-surface-variant"
          >
            <Link href="/" className="asoleg-icon-text text-inherit hover:text-primary">
              {search.breadcrumbRoot}
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/busqueda" className="asoleg-icon-text text-inherit hover:text-primary">
              {t.breadcrumbSearch}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-on-surface">{bufete.nombre}</span>
          </nav>
        </div>

        <div className="mx-auto w-full max-w-max-width px-margin py-6 sm:py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_min(100%,20rem)] lg:items-start xl:grid-cols-[minmax(0,1fr)_22rem]">
            {/* Columna principal: una tarjeta blanca con la imagen, la cabecera y las secciones */}
            <div className="min-w-0 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
              <div className="h-1 bg-secondary" aria-hidden="true" />

              <div className="relative aspect-video w-full max-w-full bg-surface-container-low">
                {currentSlide === MAP_SLIDE ? (
                  <button type="button" onClick={scrollToMap} aria-label={common.viewOnMap} className="absolute inset-0 flex items-center justify-center text-on-surface-variant">
                    {renderMapSlide(2, "text-6xl")}
                  </button>
                ) : (
                  <Image
                    src={currentSlide}
                    alt=""
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 65vw"
                  />
                )}

                {slides.length > 1 ? <PhotoArrows onStep={stepSlide} /> : null}

                {/* Favorito y compartir arriba a la derecha */}
                <div className="absolute inset-x-0 top-0 flex items-start gap-2 p-3 sm:p-4">
                  <div className="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => requestToggle(bufete.id)}
                      aria-pressed={isFavorite}
                      aria-label={isFavorite ? t.removeFavorite : t.saveFavorite}
                      className="inline-flex size-11 items-center justify-center rounded-full bg-surface-container-lowest text-error shadow-md transition-colors hover:bg-surface-container-low"
                    >
                      <FavoriteHeartIcon filled={isFavorite} className="size-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShare()}
                      aria-label={t.share}
                      className="inline-flex size-11 items-center justify-center rounded-full bg-surface-container-lowest text-primary shadow-md transition-colors hover:bg-surface-container-low"
                    >
                      <MaterialIcon name="share" />
                    </button>
                  </div>
                </div>
              </div>

              {slides.length > 1 ? (
                <ul className="flex gap-2 overflow-x-auto p-3">
                  {images.map((url, index) => (
                    <li key={url} className="shrink-0">
                      <button type="button" onClick={() => setChosenPhoto(url)} aria-pressed={url === currentSlide} aria-label={`${bufete.nombre} ${index + 1}`} className={`relative block h-14 w-20 overflow-hidden rounded-md border-2 ${url === currentSlide ? "border-secondary" : "border-transparent"}`}>
                        <Image src={url} alt="" fill className="object-cover" sizes="80px" />
                      </button>
                    </li>
                  ))}
                  {/* La última miniatura es el mapa y lleva a su apartado, como en los portales inmobiliarios */}
                  {mapViewport ? (
                    <li className="shrink-0">
                      <button type="button" onClick={scrollToMap} aria-label={common.viewOnMap} className={`relative flex h-14 w-28 items-center justify-center overflow-hidden rounded-md border-2 bg-surface-container text-on-surface-variant hover:border-secondary ${currentSlide === MAP_SLIDE ? "border-secondary" : "border-transparent"}`}>
                        {renderMapSlide(1, "text-2xl")}
                      </button>
                    </li>
                  ) : null}
                </ul>
              ) : null}

              <div className="px-5 sm:px-6">
                <header className="pt-5 sm:pt-6">
                  <h1 className="font-display-lg text-headline-md font-semibold text-primary">
                    <span className="inline-flex max-w-full flex-wrap items-center gap-2">
                      <span>{bufete.nombre}</span>
                      {bufete.verificado ? <VerifiedBadge /> : null}
                      <PlanInsignia tier={bufete.planTier} />
                    </span>
                  </h1>

                  {localityLabel ? (
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-md text-on-surface-variant">
                      <span>{localityLabel}</span>
                      {hasMapCoordinates(bufete) ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={scrollToMap}
                            className="asoleg-icon-text font-medium text-primary"
                          >
                            <span className="asoleg-icon-text__label">{common.viewOnMap}</span>
                          </button>
                        </>
                      ) : null}
                    </p>
                  ) : null}

                  <p className="asoleg-icon-row mt-4 rounded-full border border-outline-variant bg-surface-container-low px-3 py-1 text-sm text-on-surface">
                    <MaterialIcon name="support_agent" className="text-base" />
                    <span>{modalityLabel}</span>
                  </p>

                  {shareFeedback ? (
                    <p role="status" className="mt-3 text-body-sm text-primary">
                      {shareFeedback}
                    </p>
                  ) : null}
                </header>

                {bufete.descripcion?.trim() ? (
                  <section className="mt-8 border-t border-outline-variant/50 pt-8">
                    <SectionTitle>{t.aboutTitle}</SectionTitle>
                    <p className="mt-3 whitespace-pre-line text-body-md leading-relaxed text-on-surface-variant">
                      {bufete.descripcion.trim()}
                    </p>
                  </section>
                ) : null}

                {bufete.categorias.length > 0 ? (
                  <section className="mt-8 border-t border-outline-variant/50 pt-8">
                    <SectionTitle>{t.areasTitle}</SectionTitle>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {bufete.categorias.map((categoria) => (
                        <li
                          key={categoria}
                          className="rounded-full border border-outline-variant bg-surface-container-low px-3 py-1 text-sm text-on-surface"
                        >
                          {categoria}
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {bufete.abogados && bufete.abogados.length > 0 ? <FirmLawyersSection lawyers={bufete.abogados} /> : null}

                {fullAddress ? (
                  <section className="mt-8 border-t border-outline-variant/50 pt-8 pb-8">
                    <SectionTitle>{t.addressTitle}</SectionTitle>
                    <p className="mt-2 text-body-md text-on-surface-variant">{fullAddress}</p>
                  </section>
                ) : null}
              </div>

              {mapMarker && mapViewport ? (
                <div
                  ref={mapSectionRef}
                  id="bufete-map"
                  className="scroll-mt-24 border-t border-outline-variant/50"
                >
                  <div className="bufete-detail-map h-56 w-full sm:h-72">
                    <BufeteMarkersMap
                      markers={[mapMarker]}
                      selectedId={mapMarker.id}
                      onSelect={() => {}}
                      embedded
                      viewport={mapViewport}
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {/* Columna lateral fija: consulta, contacto directo y referencia, sin repetir datos */}
            <aside id="bufete-contact" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
              <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
                <div className="h-1 bg-secondary" aria-hidden="true" />
                <div className="p-5 sm:p-6">
                  <SectionTitle>{canMessage ? t.askTitle : t.contactTitle}</SectionTitle>

                  {canMessage ? <FirmContactForm firmRef={bufete.ref} areas={chatAreas} loggedIn={clienteLoggedIn} /> : null}

                  {hasEmail ? (
                    <button
                      type="button"
                      onClick={handleSendInquiry}
                      className={canMessage ? `${secondaryButtonClass} mt-3 flex w-full` : "asoleg-icon-row mt-4 flex min-h-12 w-full justify-center rounded-lg bg-primary-container px-4 py-3 text-body-sm font-semibold text-on-primary transition-opacity hover:opacity-90"}
                    >
                      <MaterialIcon name="mail" />
                      <span>{t.emailCta}</span>
                    </button>
                  ) : null}

                  {hasPhone || bufete.webUrl?.trim() ? (
                    <ul className="mt-3 flex flex-col gap-3">
                      {hasPhone ? (
                        <li>
                          <button
                            type="button"
                            onClick={handlePhone}
                            className={`${secondaryButtonClass} flex w-full`}
                          >
                            <MaterialIcon name="call" />
                            <span>{t.showPhone}</span>
                          </button>
                        </li>
                      ) : null}
                      {bufete.webUrl?.trim() ? (
                        <li>
                          <a
                            href={bufete.webUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${secondaryButtonClass} flex w-full`}
                          >
                            <MaterialIcon name="language" />
                            <span>{t.websiteCta}</span>
                          </a>
                        </li>
                      ) : null}
                    </ul>
                  ) : null}

                  {hasContactActions ? (
                    <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
                      {t.contactDisclaimer}
                    </p>
                  ) : null}

                  <p className="mt-5 border-t border-outline-variant/50 pt-5 text-sm text-on-surface-variant">
                    {t.referenceLabel}:{" "}
                    <span className="font-medium text-on-surface">{referenceCode}</span>
                  </p>

                  {!hasEmail && !hasPhone ? (
                    <p className="mt-4 text-body-sm text-on-surface-variant">{t.noContact}</p>
                  ) : null}
                </div>
              </div>
            </aside>
          </div>
        </div>
        <RecommendedBufetesCarousel bufeteRef={bufete.ref} />
      </article>

      {/* Barra fija en móvil: contactar y ver teléfono siempre a mano mientras se lee la ficha */}
      {hasContactActions ? (
        <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-outline-variant bg-surface-container-lowest px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(13,28,50,0.08)] lg:hidden">
          {canMessage || hasEmail ? (
            <button
              type="button"
              onClick={canMessage ? () => document.getElementById("bufete-contact")?.scrollIntoView({ behavior: "smooth" }) : handleSendInquiry}
              className="asoleg-icon-row flex min-h-12 flex-1 justify-center rounded-lg bg-primary-container px-4 py-3 text-body-sm font-semibold text-on-primary"
            >
              <MaterialIcon name={canMessage ? "chat" : "mail"} />
              <span>{canMessage ? t.contactButton : t.emailCta}</span>
            </button>
          ) : null}
          {hasPhone ? (
            <button
              type="button"
              onClick={handlePhone}
              className={`${secondaryButtonClass} flex flex-1`}
            >
              <MaterialIcon name="call" />
              <span>{t.showPhone}</span>
            </button>
          ) : null}
        </div>
      ) : null}

      <ConfirmDialog {...confirmDialogProps} />
    </>
  );
}
