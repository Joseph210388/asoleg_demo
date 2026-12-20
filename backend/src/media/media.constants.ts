// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
/** Tamaño máximo de subida (15 MB). Lo que se guarda pesa mucho menos: se reduce al recibirlo. */
export const MEDIA_UPLOAD_MAX_BYTES = 15 * 1024 * 1024;

/** Lado más largo, en píxeles, con el que se guarda cada tipo de imagen. */
export const IMAGE_MAX_SIDE = { foto: 2048, logo: 512, avatar: 512 } as const;
export const IMAGE_WEBP_QUALITY = 82;
/** Tope de píxeles de entrada: una imagen pequeña en peso puede ocupar gigas al abrirla. */
export const IMAGE_MAX_PIXELS = 64_000_000;

export const MEDIA_ALLOWED_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type MediaMime = (typeof MEDIA_ALLOWED_MIMES)[number];

/** Todo se guarda en WebP, venga como venga. */
export const MEDIA_STORED_EXTENSION = '.webp';

/** Las imágenes de despacho se suben por el portal del abogado, que comprueba la propiedad. */
export const MEDIA_UPLOAD_CONTEXTS = ['user-avatar'] as const;

export type MediaUploadContext = (typeof MEDIA_UPLOAD_CONTEXTS)[number];

export const MEDIA_PRIVATE_PREFIX = '/media/private';
export const MEDIA_PUBLIC_PREFIX = '/media/public';
