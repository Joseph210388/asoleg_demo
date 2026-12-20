"use client";

import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { resolveApiMediaUrl } from "@/features/media/media-url";
import { imageButtonClass } from "@/features/profesional/despacho/firm-field-styles";
import { FirmPhotoViewer } from "@/features/profesional/despacho/FirmPhotoViewer";
import { ImageDropzone } from "@/features/profesional/despacho/ImageDropzone";
import { useFirmUpload } from "@/features/profesional/despacho/use-firm-upload";
import { profesionalPanelService, type ProfesionalFirmDetail } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

/** Fotos a la vista en la ficha; el resto se ve en el visor. Quien edita cede un hueco al botón de subir. */
const PREVIEW = { edit: 2, read: 4 };

const tileClass = "relative aspect-4/3 overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container";
const badgeClass = "absolute rounded bg-primary-container px-2 py-0.5 text-label-caps text-on-primary";

type FirmGalleryProps = {
  firm: ProfesionalFirmDetail;
  onChange: (firm: ProfesionalFirmDetail) => void;
};

/** Galería del despacho. Las fotos se guardan al momento, sin esperar al botón "Guardar". */
export function FirmGallery({ firm, onChange }: FirmGalleryProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { busy, run } = useFirmUpload(onChange);
  // Foto abierta en el visor; null si está cerrado
  const [viewing, setViewing] = useState<number | null>(null);
  const { photos, photoLimit, canEdit } = firm;
  const room = Math.max(photoLimit - photos.length, 0);
  const canAdd = canEdit && room > 0;
  const preview = canEdit ? PREVIEW.edit : PREVIEW.read;
  const hidden = Math.max(photos.length - preview, 0);
  // Al cambiar la portada el servidor reordena: se sigue la foto por su id, no por su posición
  const viewingIndex = photos.findIndex((photo) => photo.id === viewing);

  /** De una en una: el servidor comprueba el límite en cada foto. */
  const addPhotos = (files: File[]) => {
    if (files.length > room) toastService.error(t.galleryFull);
    const accepted = files.slice(0, room);
    if (accepted.length === 0) return;
    void run(async () => {
      let updated = firm;
      for (const file of accepted) {
        updated = await profesionalPanelService.addPhoto(firm.id, file);
        onChange(updated);
      }
      return updated;
    });
  };

  /** Imagen con su etiqueta: portada, u oculta si el plan ya no la publica. */
  const picture = (photo: ProfesionalFirmDetail["photos"][number], index: number) => (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- imagen subida por el usuario, servida por el API */}
      <img src={resolveApiMediaUrl(photo.url) ?? ""} alt="" className={`size-full object-cover ${index >= photoLimit ? "opacity-40 grayscale" : ""}`} />
      {/* Abajo, para que no choque con los botones en miniaturas estrechas */}
      {photo.isCover ? <span className={`${badgeClass} bottom-2 left-2`}>{t.galleryCover}</span> : null}
      {index >= photoLimit ? <span className={`${badgeClass} bottom-2 left-2`}>{t.galleryHidden}</span> : null}
    </>
  );

  const actions = (photo: ProfesionalFirmDetail["photos"][number]) =>
    canEdit ? (
      <div className="absolute right-1.5 top-1.5 flex gap-1.5">
        {!photo.isCover ? (
          <button type="button" disabled={busy} onClick={() => run(() => profesionalPanelService.setCover(firm.id, photo.id))} aria-label={t.galleryMakeCover} title={t.galleryMakeCover} className={`${imageButtonClass} text-secondary`}>
            <MaterialIcon name="star" className="text-lg" />
          </button>
        ) : null}
        <button type="button" disabled={busy} onClick={() => run(() => profesionalPanelService.removePhoto(firm.id, photo.id))} aria-label={t.galleryRemove} title={t.galleryRemove} className={`${imageButtonClass} text-error`}>
          <MaterialIcon name="delete" className="text-lg" />
        </button>
      </div>
    ) : null;

  /** Antes de borrar la foto abierta se pasa a la vecina; si era la única, el visor se cierra. */
  const removeViewed = () => {
    const id = photos[viewingIndex].id;
    setViewing((photos[viewingIndex + 1] ?? photos[viewingIndex - 1])?.id ?? null);
    void run(() => profesionalPanelService.removePhoto(firm.id, id));
  };

  return (
    <div className="@container flex min-w-0 flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-label-caps uppercase text-on-surface-variant">{t.galleryTitle}</p>
        <p className="text-sm text-on-surface-variant">{t.galleryCount.replace("{count}", String(photos.length)).replace("{limit}", String(photoLimit))}</p>
      </div>

      <ul className={`grid grid-cols-2 gap-3 ${canEdit ? "@md:grid-cols-3" : "@md:grid-cols-4"}`}>
        {canAdd ? (
          // Sin fotos todavía, la zona de subida ocupa todo el ancho
          <li className={photos.length === 0 ? "col-span-full" : ""}>
            <ImageDropzone
              label={busy ? t.saving : t.galleryAdd}
              hint={t.galleryFormats}
              busy={busy}
              multiple={room > 1}
              className={`h-full ${photos.length === 0 ? "min-h-44" : "min-h-28"}`}
              onFiles={addPhotos}
            />
          </li>
        ) : null}

        {photos.slice(0, preview).map((photo, index) => (
          <li key={photo.id} className={tileClass}>
            {picture(photo, index)}
            {/* La última miniatura solo abre el visor: borrar sobre el "+N" daría toques por error */}
            {index === preview - 1 && hidden > 0 ? (
              <button type="button" onClick={() => setViewing(photos[0].id)} aria-label={t.galleryViewAll.replace("{count}", String(photos.length))} className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-on-surface/55 p-2 text-center text-on-primary hover:bg-on-surface/65">
                <span className="text-headline-sm font-semibold">+{hidden}</span>
                <span className={`text-sm ${canEdit ? "" : "hidden @xl:block"}`}>{t.galleryViewAll.replace("{count}", String(photos.length))}</span>
              </button>
            ) : (
              <>
                <button type="button" onClick={() => setViewing(photo.id)} aria-label={t.galleryOpen.replace("{number}", String(index + 1))} className="absolute inset-0 cursor-zoom-in" />
                {actions(photo)}
              </>
            )}
          </li>
        ))}
      </ul>

      {canEdit && room === 0 ? <p className="text-sm text-on-surface-variant">{t.galleryFull}</p> : null}

      {viewingIndex >= 0 ? (
        <FirmPhotoViewer
          photos={photos}
          index={viewingIndex}
          photoLimit={photoLimit}
          canEdit={canEdit}
          busy={busy}
          onSelect={(index) => setViewing(photos[index].id)}
          onMakeCover={() => run(() => profesionalPanelService.setCover(firm.id, photos[viewingIndex].id))}
          onRemove={removeViewed}
          onClose={() => setViewing(null)}
        />
      ) : null}
    </div>
  );
}
