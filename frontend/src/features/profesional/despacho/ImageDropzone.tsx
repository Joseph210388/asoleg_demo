import type { DragEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { ACCEPTED_IMAGES } from "@/features/profesional/despacho/use-firm-upload";

type ImageDropzoneProps = {
  label: string;
  hint: string;
  busy: boolean;
  multiple?: boolean;
  /** Para fijar la altura o la proporción según dónde se use */
  className?: string;
  onFiles: (files: File[]) => void;
};

/** Zona punteada para subir imágenes, pulsando o arrastrando. */
export function ImageDropzone({ label, hint, busy, multiple = false, className = "", onFiles }: ImageDropzoneProps) {
  const drop = (event: DragEvent) => {
    event.preventDefault();
    if (!busy) onFiles([...event.dataTransfer.files]);
  };

  return (
    <label
      onDragOver={(event) => event.preventDefault()}
      onDrop={drop}
      className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-outline-variant bg-surface-container-low p-2 text-center text-sm text-on-surface transition-colors hover:border-secondary hover:bg-surface-container focus-within:ring-2 focus-within:ring-primary-container ${className}`}
    >
      <MaterialIcon name="add_photo_alternate" className="text-2xl text-secondary" />
      {label}
      <span className="text-xs text-on-surface-variant">{hint}</span>
      <input
        type="file"
        accept={ACCEPTED_IMAGES}
        multiple={multiple}
        className="sr-only"
        disabled={busy}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          onFiles(files);
        }}
      />
    </label>
  );
}
