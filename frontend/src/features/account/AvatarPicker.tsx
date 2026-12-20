"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PrivateMediaImage } from "@/features/media/PrivateMediaImage";
import { uploadMediaFile } from "@/features/media/upload-media";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

type AvatarPickerProps = {
  mediaUrl: string | null;
  getToken: () => string | null;
  initials: string;
  onUploaded: (mediaUrl: string) => void;
};

/** Foto de perfil redonda con botón para cambiarla. */
export function AvatarPicker({ mediaUrl, getToken, initials, onUploaded }: AvatarPickerProps) {
  const { dictionary } = useI18n();
  const t = dictionary.profile;
  const inputRef = useRef<HTMLInputElement>(null);
  // Cambia tras cada subida para que el navegador recargue la imagen con la misma URL
  const [cacheKey, setCacheKey] = useState(0);
  const [uploading, setUploading] = useState(false);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Se vacía para poder volver a elegir la misma imagen si hace falta
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadMediaFile({ file, context: "user-avatar", getToken });
      setCacheKey(Date.now());
      onUploaded(result.fotoUrl ?? result.url);
      toastService.success(t.saveSuccess);
    } catch {
      toastService.error(t.avatarUploadError);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex justify-center">
      <div className="relative h-20 w-20">
        <div className="relative h-full w-full overflow-hidden rounded-full bg-primary-container">
          <PrivateMediaImage
            mediaUrl={mediaUrl}
            getToken={getToken}
            cacheKey={cacheKey}
            alt={t.avatarAlt}
            className="h-full w-full object-cover"
            fallback={
              <span className="flex h-full w-full items-center justify-center font-label-caps text-label-caps text-on-primary">
                {initials}
              </span>
            }
          />
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          aria-label={t.avatarChange}
          className="absolute -bottom-2 -right-4 flex min-h-11 min-w-11 items-center justify-center rounded-full border-2 border-surface-container-lowest bg-primary-container text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <MaterialIcon name="edit" className="text-base" />
        </button>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={upload} />
      </div>
    </div>
  );
}
