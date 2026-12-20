import { FirmGallery } from "@/features/profesional/despacho/FirmGallery";
import { FirmLogo } from "@/features/profesional/despacho/FirmLogo";
import type { ProfesionalFirmDetail } from "@/features/profesional/services/profesional-panel.service";

type FirmIdentitySectionProps = {
  firm: ProfesionalFirmDetail;
  onChange: (firm: ProfesionalFirmDetail) => void;
};

/** Imágenes del despacho: logo en una columna estrecha y galería en el resto; en móvil, una debajo de otra. */
export function FirmIdentitySection({ firm, onChange }: FirmIdentitySectionProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[11rem_minmax(0,1fr)]">
      <FirmLogo firm={firm} onChange={onChange} />
      {/* La línea separa las dos zonas: arriba en móvil y a la izquierda cuando van lado a lado */}
      <div className="min-w-0 border-t border-outline-variant/60 pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0">
        <FirmGallery firm={firm} onChange={onChange} />
      </div>
    </div>
  );
}
