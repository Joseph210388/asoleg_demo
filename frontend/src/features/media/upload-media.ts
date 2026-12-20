import { bearerAuthHeaders } from "@/features/auth/shared/bearer-headers";
import { IMAGE_MAX_SIDE, resizeImage } from "@/features/media/resize-image";

type UploadMediaOptions = {
  file: File;
  context: "user-avatar";
  getToken: () => string | null;
};

type UploadMediaResponse = {
  url: string;
  fotoUrl?: string;
};

export async function uploadMediaFile({
  file,
  context,
  getToken,
}: UploadMediaOptions): Promise<UploadMediaResponse> {
  const form = new FormData();
  form.append("file", await resizeImage(file, IMAGE_MAX_SIDE.avatar));
  form.append("context", context);

  const res = await fetch("/api/media/upload", {
    method: "POST",
    headers: bearerAuthHeaders(getToken),
    body: form,
  });

  const data = (await res.json().catch(() => null)) as
    | UploadMediaResponse
    | { message?: string | string[] }
    | null;

  if (!res.ok) {
    const msg =
      data && typeof data === "object" && "message" in data
        ? data.message
        : "No se pudo subir la imagen";
    throw new Error(Array.isArray(msg) ? msg.join(", ") : String(msg));
  }

  if (!data || typeof data !== "object" || !("url" in data)) {
    throw new Error("Respuesta de subida inesperada");
  }

  return data as UploadMediaResponse;
}
