import { PublicSiteShell } from "@/features/landing/shell/PublicSiteShell";
import { AboutMissionSection } from "@/features/landing/about/AboutMissionSection";
import { AboutValuesSection } from "@/features/landing/about/AboutValuesSection";
import { AboutVisionSection } from "@/features/landing/about/AboutVisionSection";

export default function SobreNosotrosPage() {
  return (
    <PublicSiteShell>
      <AboutMissionSection />
      <AboutValuesSection />
      <AboutVisionSection />
    </PublicSiteShell>
  );
}
