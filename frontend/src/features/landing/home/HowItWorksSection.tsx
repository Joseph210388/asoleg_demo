import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { StaggerReveal, StaggerRevealItem } from "@/components/motion/StaggerReveal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const steps = [
  {
    icon: "search" as const,
    title: "1. Encuentra",
    body: "Busca abogados por especialidad y ubicación. Filtra por experiencia y tarifas.",
  },
  {
    icon: "verified_user" as const,
    title: "2. Verifica",
    body: "Revisa perfiles detallados, credenciales verificadas y opiniones de otros clientes.",
  },
  {
    icon: "handshake" as const,
    title: "3. Conecta",
    body: "Contacta directamente y de forma segura con el profesional elegido para iniciar tu caso.",
  },
];

export function HowItWorksSection() {
  return (
    <RevealOnScroll as="section" className="mx-auto max-w-max-width px-margin py-section-padding">
      <h2 className="font-display-lg text-headline-md mb-12 text-center text-primary sm:mb-16">
        Cómo funciona ASOLEG
      </h2>
      <StaggerReveal className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
        {steps.map((step) => (
          <StaggerRevealItem
            key={step.title}
            className="flex flex-col items-center text-center"
          >
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-low">
              <MaterialIcon name={step.icon} className="text-3xl text-primary" />
            </div>
            <h3 className="font-headline-sm text-headline-sm mb-4 text-primary">
              {step.title}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {step.body}
            </p>
          </StaggerRevealItem>
        ))}
      </StaggerReveal>
    </RevealOnScroll>
  );
}
