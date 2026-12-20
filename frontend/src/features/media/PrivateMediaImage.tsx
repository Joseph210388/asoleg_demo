"use client";

import { useEffect, useState } from "react";
import { bearerAuthHeaders } from "@/features/auth/shared/bearer-headers";
import {
  isPrivateMediaUrl,
  resolveApiMediaUrl,
  resolvePrivateAvatarFetchUrl,
} from "@/features/media/media-url";

type PrivateMediaImageProps = {
  mediaUrl: string | null | undefined;
  getToken: () => string | null;
  alt?: string;
  className?: string;
  fallback: React.ReactNode;
  /** Fuerza recarga tras nueva subida con la misma URL en BD */
  cacheKey?: string | number;
};

/** Resuelve una imagen a algo que acepta `<img>`: las privadas se descargan con token. */
export function usePrivateMediaSrc(
  mediaUrl: string | null | undefined,
  getToken: () => string | null,
  cacheKey: string | number = 0,
): string | null {
  // Se guarda con su URL de origen: al cambiar de persona no debe verse la foto de la anterior
  const [loaded, setLoaded] = useState<{ source: string; src: string } | null>(null);
  const isPrivate = Boolean(mediaUrl) && isPrivateMediaUrl(mediaUrl);

  useEffect(() => {
    if (!mediaUrl || !isPrivate) return;
    const apiUrl = resolvePrivateAvatarFetchUrl(mediaUrl);
    if (!apiUrl) return;

    let objectUrl: string | null = null;
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(`${apiUrl}?v=${cacheKey}`, {
          headers: bearerAuthHeaders(getToken),
        });
        if (!res.ok) throw new Error("No autorizado");
        const blob = await res.blob();
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setLoaded({ source: mediaUrl, src: objectUrl });
      } catch {
        if (!cancelled) setLoaded(null);
      }
    };

    void load();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [cacheKey, getToken, isPrivate, mediaUrl]);

  if (!mediaUrl) return null;
  if (!isPrivate) return resolveApiMediaUrl(mediaUrl);
  return loaded?.source === mediaUrl ? loaded.src : null;
}

/**
 * Muestra imágenes privadas con token (blob URL). Las públicas usan src directo.
 */
export function PrivateMediaImage({
  mediaUrl,
  getToken,
  alt = "",
  className,
  fallback,
  cacheKey = 0,
}: PrivateMediaImageProps) {
  const src = usePrivateMediaSrc(mediaUrl, getToken, cacheKey);

  if (!src) return fallback;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- blob URL con Authorization
    <img src={src} alt={alt} className={className} />
  );
}
