import Image from "next/image";
import Link from "next/link";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { StaggerReveal, StaggerRevealItem } from "@/components/motion/StaggerReveal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { LAWYER_AVATARS } from "@/features/landing/assets/landing-media";

type LawyerCard = {
  name: string;
  meta: string;
  reviews: string;
  avatar: string;
  stars: "fourHalf" | "five" | "four";
};

const lawyers: LawyerCard[] = [
  {
    name: "Dra. Elena Martínez",
    meta: "Derecho penal | Madrid",
    reviews: "(48 reseñas)",
    avatar: LAWYER_AVATARS.elena,
    stars: "fourHalf",
  },
  {
    name: "Lic. Carlos Ruiz",
    meta: "Derecho corporativo | Barcelona",
    reviews: "(112 reseñas)",
    avatar: LAWYER_AVATARS.carlos,
    stars: "five",
  },
  {
    name: "Dra. Sofía Gómez",
    meta: "Derecho de familia | Valencia",
    reviews: "(24 reseñas)",
    avatar: LAWYER_AVATARS.sofia,
    stars: "four",
  },
];

function Stars({ variant }: { variant: LawyerCard["stars"] }) {
  const filled = (n: number) => (
    <MaterialIcon key={n} name="star" className="text-sm text-secondary" filled />
  );
  const empty = (n: number) => (
    <MaterialIcon key={n} name="star_border" className="text-sm text-outline" />
  );

  if (variant === "five") {
    return <>{[1, 2, 3, 4, 5].map((n) => filled(n))}</>;
  }
  if (variant === "fourHalf") {
    return (
      <>
        {[1, 2, 3, 4].map((n) => filled(n))}
        <MaterialIcon name="star_half" className="text-sm text-secondary" filled />
      </>
    );
  }
  return (
    <>
      {[1, 2, 3, 4].map((n) => filled(n))}
      {empty(5)}
    </>
  );
}

export function FeaturedProfessionalsSection() {
  return (
    <RevealOnScroll
      as="section"
      className="border-t border-outline-variant/30 bg-surface-container-lowest px-margin py-section-padding"
    >
      <div className="mx-auto max-w-max-width">
        <div className="mb-10 flex flex-col gap-4 sm:mb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display-lg text-headline-md mb-3 text-primary md:mb-4">
              Profesionales destacados
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Abogados verificados con las mejores valoraciones.
            </p>
          </div>
          <Link
            href="#"
            className="font-label-caps text-label-caps uppercase text-secondary hover:underline"
          >
            Ver todos
          </Link>
        </div>
        <StaggerReveal className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {lawyers.map((lawyer) => (
            <StaggerRevealItem key={lawyer.name}>
            <article
              className="h-full overflow-hidden rounded-xl border border-outline-variant/30 bg-surface transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]"
            >
              <div className="p-6">
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-surface-container-high">
                    <Image
                      src={lawyer.avatar}
                      alt={lawyer.name}
                      width={64}
                      height={64}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="inline-flex max-w-[min(100%,11rem)] items-center gap-1 rounded bg-sky-100 px-2 py-1 text-xs font-semibold text-sky-800">
                    <MaterialIcon name="verified" className="text-[14px]" />
                    Abogado verificado
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm mb-1 text-primary">
                  {lawyer.name}
                </h3>
                <p className="font-body-md text-body-md mb-2 text-sm text-on-surface-variant">
                  {lawyer.meta}
                </p>
                <div className="mb-4 flex flex-wrap items-center gap-1">
                  <Stars variant={lawyer.stars} />
                  <span className="font-body-md ml-1 text-xs text-on-surface-variant">
                    {lawyer.reviews}
                  </span>
                </div>
                <button
                  type="button"
                  className="mt-2 w-full rounded bg-primary-container py-2 font-label-caps text-label-caps uppercase text-on-primary transition-colors hover:bg-primary-container/90"
                >
                  Ver perfil
                </button>
              </div>
            </article>
            </StaggerRevealItem>
          ))}
        </StaggerReveal>
      </div>
    </RevealOnScroll>
  );
}
