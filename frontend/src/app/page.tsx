import { FeaturedProfessionalsSection } from "@/features/landing/home/FeaturedProfessionalsSection";
import { HowItWorksSection } from "@/features/landing/home/HowItWorksSection";
import { LandingHero } from "@/features/landing/home/LandingHero";
import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { SpecialtiesGrid } from "@/features/landing/home/SpecialtiesGrid";
import { VerificationSection } from "@/features/landing/home/VerificationSection";
import { AboutValuesSection } from "@/features/landing/about/AboutValuesSection";

export default function Home() {
  return (
    <PublicSiteShell>
      <LandingHero />
      <HowItWorksSection />
      <VerificationSection />
      <SpecialtiesGrid />
      <FeaturedProfessionalsSection />
      <AboutValuesSection />
    </PublicSiteShell>
  );
}
