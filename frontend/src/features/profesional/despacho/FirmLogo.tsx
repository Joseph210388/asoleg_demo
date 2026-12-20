"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { resolveApiMediaUrl } from "@/features/media/media-url";
import { imageButtonClass } from "@/features/profesional/despacho/firm-field-styles";
import { ImageDropzone } from "@/features/profesional/despacho/ImageDropzone";
import { ACCEPTED_IMAGES, useFirmUpload } from "@/features/profesional/despacho/use-firm-upload";
import { profesionalPanelService, type ProfesionalFirmDetail } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { FirmLogoImage } from "@/features/profesional/despacho/FirmLogoImage";

type FirmLogoProps = {
  firm: ProfesionalFirmDetail;
  onChange: (firm: ProfesionalFirmDetail) => void;
};

/** Logo del despacho: sin imagen es una zona de subida; con imagen, permite reemplazarla o quitarla. */
export function FirmLogo({ firm, onChange }: FirmLogoProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { busy, run } = useFirmUpload(onChange);
  const { canEdit } = firm;
  const logo = resolveApiMediaUrl(firm.logoUrl);

  const upload = (files: File[]) => {
    const [file] = files;
    if (file) void run(() => profesionalPanelService.uploadLogo(firm.id, file));
  };

  return (
    <div className="flex w-full max-w-44 flex-col gap-3">
      <p className="text-label-caps uppercase text-on-surface-variant">{t.logoTitle}</p>

      {!logo && canEdit ? (
        <ImageDropzone label={busy ? t.saving : t.logoAdd} hint={t.logoHint} busy={busy} className="aspect-square" onFiles={upload} />
      ) : (
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-outline-variant bg-surface-container font-display-lg text-headline-sm text-on-surface">
          <FirmLogoImage firm={firm} />
          {logo && canEdit ? (
            <div className="absolute bottom-1.5 right-1.5 flex gap-1.5 font-sans">
              <label title={t.logoChange} className={`${imageButtonClass} cursor-pointer text-secondary focus-within:ring-2 focus-within:ring-primary-container`}>
                <MaterialIcon name="edit" className="text-lg" />
                <input
                  type="file"
                  accept={ACCEPTED_IMAGES}
                  aria-label={t.logoChange}
                  className="sr-only"
                  disabled={busy}
                  onChange={(event) => {
                    const files = [...(event.target.files ?? [])];
                    event.target.value = "";
                    upload(files);
                  }}
                />
              </label>
              <button type="button" disabled={busy} onClick={() => run(() => profesionalPanelService.removeLogo(firm.id))} aria-label={t.logoRemove} title={t.logoRemove} className={`${imageButtonClass} text-error`}>
                <MaterialIcon name="delete" className="text-lg" />
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
