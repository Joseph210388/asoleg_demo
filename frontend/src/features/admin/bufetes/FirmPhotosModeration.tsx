"use client";

import { useState } from "react";
import { photoActionClass, PhotoViewer } from "@/components/ui/PhotoViewer";
import { DeletePhotoButton } from "@/features/admin/shared/DeletePhotoButton";
import { useI18n } from "@/i18n/I18nProvider";

export type FirmPhoto = { id: number; url: string; isCover: boolean };

type FirmPhotosModerationProps = {
  firmId: number;
  name: string;
  logoUrl: string | null;
  photos: FirmPhoto[];
  onChange: (changes: { logoUrl?: string | null; fotos?: FirmPhoto[] }) => void;
};

/** Logo y galería del despacho en el mismo visor, para que el admin retire lo que no deba publicarse. */
export function FirmPhotosModeration({ firmId, name, logoUrl, photos, onChange }: FirmPhotosModerationProps) {
  const { dictionary } = useI18n();
  const t = dictionary.admin.photos;
  const [selected, setSelected] = useState(0);
  const base = `/media/admin/firms/${firmId}`;

  const items = [
    ...(logoUrl ? [{ id: "logo", url: logoUrl, badge: t.logo, path: `${base}/logo`, remove: () => onChange({ logoUrl: null }) }] : []),
    ...photos.map((photo, position) => ({
      id: String(photo.id),
      url: photo.url,
      badge: photo.isCover ? t.cover : t.photo.replace("{n}", String(position + 1)),
      path: `${base}/photos/${photo.id}`,
      remove: () => onChange({ fotos: photos.filter((item) => item.id !== photo.id) }),
    })),
  ];

  if (items.length === 0) return <p className="text-body-md text-on-surface-variant sm:col-span-2">{t.firmEmpty}</p>;

  // Tras borrar la última se pasa a la anterior
  const index = Math.min(selected, items.length - 1);
  const current = items[index];

  return (
    <PhotoViewer
      photos={items}
      index={index}
      onSelect={setSelected}
      actions={<DeletePhotoButton key={current.id} path={current.path} owner={`${current.badge} · ${name}`} onDeleted={current.remove} className={photoActionClass} />}
    />
  );
}
