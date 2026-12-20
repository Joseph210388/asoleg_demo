import { resolveApiMediaUrl } from "@/features/media/media-url";
import { getInitials } from "@/lib/get-initials";

type FirmLogoImageProps = {
  firm: { name: string; logoUrl: string | null };
  className?: string;
};

/** Logo del despacho o, si no tiene, sus iniciales. El tamaño y el marco los pone quien lo usa. */
export function FirmLogoImage({ firm, className = "size-full object-cover" }: FirmLogoImageProps) {
  const logo = resolveApiMediaUrl(firm.logoUrl);
  // eslint-disable-next-line @next/next/no-img-element -- imagen subida por el usuario, servida por el API
  return logo ? <img src={logo} alt="" className={className} /> : getInitials(firm.name);
}
