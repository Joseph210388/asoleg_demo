import Link from "next/link";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { StaggerReveal, StaggerRevealItem } from "@/components/motion/StaggerReveal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const specialties = [
  { icon: "gavel" as const, label: "Derecho penal" },
  { icon: "family_restroom" as const, label: "Derecho de familia" },
  { icon: "business_center" as const, label: "Derecho corporativo" },
  { icon: "real_estate_agent" as const, label: "Derecho inmobiliario" },
  { icon: "engineering" as const, label: "Derecho laboral" },
  { icon: "receipt_long" as const, label: "Derecho fiscal" },
  { icon: "public" as const, label: "Derecho internacional" },
  { icon: "account_balance" as const, label: "Derecho administrativo" },
] as const;

export function SpecialtiesGrid() {
  return (
    <RevealOnScroll as="section" className="mx-auto max-w-max-width px-margin py-section-padding">
      <h2 className="font-display-lg text-headline-md mb-12 text-center text-primary sm:mb-16">
        Especialidades destacadas
      </h2>
      <StaggerReveal className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-4">
        {specialties.map((item) => (
          <StaggerRevealItem key={item.label}>
          <Link
            href="#"
            className="flex h-full flex-col items-center rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-3 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary hover:shadow-[0_4px_14px_0_rgba(0,0,0,0.05)] sm:p-6"
          >
            <MaterialIcon
              name={item.icon}
              className="mb-2 text-2xl text-primary sm:mb-4 sm:text-3xl"
            />
            <span className="font-body-md text-[0.8125rem] font-semibold text-primary text-balance line-clamp-2 sm:text-body-md">
              {item.label}
            </span>
          </Link>
          </StaggerRevealItem>
        ))}
      </StaggerReveal>
    </RevealOnScroll>
  );
}
