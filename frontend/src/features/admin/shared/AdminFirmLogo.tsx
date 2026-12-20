import { FirmLogoImage } from "@/features/profesional/despacho/FirmLogoImage";

/** Logo de un despacho en listas y tablas del panel; sin logo, sus iniciales. */
export function AdminFirmLogo({ name, logoUrl, className = "size-10" }: { name: string; logoUrl: string | null; className?: string }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-container font-semibold text-on-surface ${className}`}>
      <FirmLogoImage firm={{ name, logoUrl }} />
    </span>
  );
}
