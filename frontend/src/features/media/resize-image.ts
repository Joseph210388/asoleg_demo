/** Lado más largo, en píxeles, de cada tipo de imagen. El servidor aplica los mismos topes. */
export const IMAGE_MAX_SIDE = { photo: 2048, logo: 512, avatar: 512 } as const;

/**
 * Encoge la imagen antes de subirla para que las fotos grandes del móvil suban rápido y no se
 * rechacen por peso. Si el navegador no puede, se envía la original: el servidor la reduce igual.
 */
export async function resizeImage(file: File, maxSide: number): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = maxSide / Math.max(bitmap.width, bitmap.height);
    if (scale >= 1) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
    // Algunos navegadores no generan WebP y devuelven PNG: solo se usa si de verdad pesa menos
    if (!blob || blob.size >= file.size) return file;
    const extension = blob.type.split("/")[1];
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.${extension}`, { type: blob.type });
  } catch {
    return file;
  }
}
