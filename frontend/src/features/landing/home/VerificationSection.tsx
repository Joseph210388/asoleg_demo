import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { VERIFICATION_SECTION_BG_URL } from "@/features/landing/assets/landing-media";

const checks = [
  {
    title: "Validación de la administración ASOLEG",
    body: "Revisión exhaustiva de perfiles y trayectoria profesional.",
  },
  {
    title: "Verificación obligatoria con el colegio de abogados",
    body: "Confirmación de colegiación activa y ausencia de sanciones disciplinarias.",
  },
  {
    title: "Auditorías periódicas",
    body: "Actualización continua de credenciales y seguros de responsabilidad civil.",
  },
];

export function VerificationSection() {
  const backgroundImage = `linear-gradient(rgba(242, 244, 246, 0.92), rgba(242, 244, 246, 0.92)), url(${VERIFICATION_SECTION_BG_URL})`;

  return (
    <RevealOnScroll
      as="section"
      className="bg-surface-container-low bg-cover bg-center px-margin py-section-padding"
      style={{ backgroundImage }}
    >
      <div className="mx-auto flex max-w-max-width flex-col items-center gap-12 md:flex-row md:gap-16">
        <div className="min-w-0 flex-1">
          <h2 className="font-display-lg text-headline-md mb-6 text-primary">
            Verificación rigurosa y transparente
          </h2>
          <p className="font-body-lg text-body-lg mb-8 text-on-surface-variant">
            En ASOLEG, tu seguridad es nuestra prioridad. Nuestro proceso de
            verificación garantiza que cada abogado en nuestra plataforma sea un
            profesional de confianza.
          </p>
          <ul className="space-y-4">
            {checks.map((item) => (
              <li key={item.title} className="flex items-start gap-4">
                <MaterialIcon
                  name="check_circle"
                  className="mt-1 shrink-0 text-secondary"
                />
                <div>
                  <h4 className="font-body-md text-body-md font-semibold text-primary">
                    {item.title}
                  </h4>
                  <p className="mt-1 font-body-md text-sm text-on-surface-variant">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex w-full flex-1 flex-col items-center justify-center rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-8 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <MaterialIcon
            name="workspace_premium"
            className="mb-4 text-6xl text-secondary"
          />
          <h3 className="font-headline-sm text-headline-sm mb-2 text-primary">
            Sello de calidad ASOLEG
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Busca este distintivo en los perfiles de nuestros abogados para
            tener la máxima tranquilidad.
          </p>
        </div>
      </div>
    </RevealOnScroll>
  );
}
