/** Convierte rutas `/media/...` del API al proxy `/api` del frontend. */
export function resolveApiMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/media/")) return `/api${path}`;
  return path;
}

export function isPrivateMediaUrl(path: string | null | undefined): boolean {
  return Boolean(path?.startsWith("/media/private"));
}

export function isPublicMediaUrl(path: string | null | undefined): boolean {
  return Boolean(path?.startsWith("/media/public"));
}

/**
 * Endpoint de descarga de avatar privado (sin extensión en la URL de la API).
 * La ruta guardada en BD sí puede llevar .jpg / .webp.
 */
export function resolvePrivateAvatarFetchUrl(path: string): string | null {
  const withRole = path.match(
    /^\/media\/private\/users\/([a-z0-9_-]+)\/(\d+)\/avatar(?:\.[a-zA-Z0-9]+)?$/,
  );
  if (withRole) {
    return `/api/media/private/users/${withRole[1]}/${withRole[2]}/avatar`;
  }

  const legacy = path.match(/^\/media\/private\/users\/(\d+)\/avatar(?:\.[a-zA-Z0-9]+)?$/);
  if (legacy) {
    return `/api/media/private/users/${legacy[1]}/avatar`;
  }

  return null;
}
