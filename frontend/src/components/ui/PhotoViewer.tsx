"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { PhotoArrows } from "@/components/ui/PhotoArrows";
import { resolveApiMediaUrl } from "@/features/media/media-url";
import { useI18n } from "@/i18n/I18nProvider";

export const photoActionClass = "flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg bg-surface-container-lowest/95 text-body-md font-semibold shadow-sm hover:bg-surface-container-lowest disabled:opacity-60 sm:px-4";

export type ViewerPhoto = {
  id: string | number;
  url: string;
  /** Etiqueta sobre la imagen, como "Portada" */
  badge?: string;
  /** Se ve apagada: existe, pero no se publica */
  dimmed?: boolean;
};

type PhotoViewerProps = {
  photos: ViewerPhoto[];
  /** Posición de la foto que se está viendo */
  index: number;
  onSelect: (index: number) => void;
  /** Botones sobre la imagen grande */
  actions?: ReactNode;
};

/** Una foto grande y debajo la tira de miniaturas, que se desplaza de lado si no caben. */
export function PhotoViewer({ photos, index, onSelect, actions }: PhotoViewerProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const photo = photos[index];
  const many = photos.length > 1;
  const selectedThumb = useRef<HTMLButtonElement>(null);

  // Al pasar de foto se da la vuelta: tras la última viene la primera
  const move = (step: number) => onSelect((index + step + photos.length) % photos.length);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    selectedThumb.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [index]);

  return (
    <div className="flex min-w-0 flex-col gap-3 sm:col-span-2">
      <div className="relative h-[45dvh] overflow-hidden rounded-lg bg-surface-container">
        {/* eslint-disable-next-line @next/next/no-img-element -- imagen subida por el usuario, servida por el API */}
        <img src={resolveApiMediaUrl(photo.url) ?? ""} alt={photo.badge ?? ""} className={`size-full object-contain ${photo.dimmed ? "opacity-40 grayscale" : ""}`} />
        {photo.badge ? <span className="absolute left-2 top-2 rounded bg-primary-container px-2 py-0.5 text-label-caps text-on-primary">{photo.badge}</span> : null}
        {actions ? <div className="absolute right-2 top-2 flex gap-2">{actions}</div> : null}
        {many ? <PhotoArrows onStep={move} /> : null}
      </div>

      <p className="text-center text-sm text-on-surface-variant">{index + 1} / {photos.length}</p>

      {many ? (
        <ul className="mx-auto flex w-fit max-w-full gap-2 overflow-x-auto p-1">
          {photos.map((item, position) => (
            <li key={item.id} className="shrink-0">
              <button
                type="button"
                ref={position === index ? selectedThumb : undefined}
                onClick={() => onSelect(position)}
                aria-label={t.galleryOpen.replace("{number}", String(position + 1))}
                aria-current={position === index}
                className={`block size-16 overflow-hidden rounded-lg border-2 ${position === index ? "border-secondary" : "border-transparent opacity-70 hover:opacity-100"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- imagen subida por el usuario, servida por el API */}
                <img src={resolveApiMediaUrl(item.url) ?? ""} alt="" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
