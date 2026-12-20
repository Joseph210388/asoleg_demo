"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { photoActionClass, PhotoViewer } from "@/components/ui/PhotoViewer";
import { FichaDialog } from "@/features/admin/shared/FichaDialog";
import type { ProfesionalFirmDetail } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

type FirmPhotoViewerProps = {
  photos: ProfesionalFirmDetail["photos"];
  /** Posición de la foto que se está viendo */
  index: number;
  photoLimit: number;
  canEdit: boolean;
  busy: boolean;
  onSelect: (index: number) => void;
  onMakeCover: () => void;
  onRemove: () => void;
  onClose: () => void;
};

/** Visor de las fotos del despacho, con la portada y el borrado para quien puede editar. */
export function FirmPhotoViewer({ photos, index, photoLimit, canEdit, busy, onSelect, onMakeCover, onRemove, onClose }: FirmPhotoViewerProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const photo = photos[index];

  return (
    <FichaDialog title={t.galleryTitle} icon="photo_library" onClose={onClose}>
      <PhotoViewer
        photos={photos.map((item, position) => ({
          id: item.id,
          url: item.url,
          badge: item.isCover ? t.galleryCover : position >= photoLimit ? t.galleryHidden : undefined,
          dimmed: position >= photoLimit,
        }))}
        index={index}
        onSelect={onSelect}
        actions={
          canEdit ? (
            <>
              {!photo.isCover ? (
                <button type="button" disabled={busy} onClick={onMakeCover} title={t.galleryMakeCover} className={photoActionClass}>
                  <MaterialIcon name="star" className="text-lg text-secondary" />
                  <span className="sr-only sm:not-sr-only">{t.galleryMakeCover}</span>
                </button>
              ) : null}
              <button type="button" disabled={busy} onClick={onRemove} title={t.galleryRemove} className={`${photoActionClass} text-error`}>
                <MaterialIcon name="delete" className="text-lg" />
                <span className="sr-only sm:not-sr-only">{t.galleryRemove}</span>
              </button>
            </>
          ) : null
        }
      />
    </FichaDialog>
  );
}
