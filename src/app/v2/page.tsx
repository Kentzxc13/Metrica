import type { Metadata } from "next";
import { OrbitalHero } from "@/components/landing/OrbitalHero";
import { VariantSwitcher } from "@/components/landing/VariantSwitcher";
import { V2CockpitShowcase } from "@/components/landing-v2/V2CockpitShowcase";
import { V2TelemetryRibbon } from "@/components/landing-v2/V2TelemetryRibbon";
import { V2WorkspaceTour } from "@/components/landing-v2/V2WorkspaceTour";
import { V2PipelinesGovernance } from "@/components/landing-v2/V2PipelinesGovernance";
import { V2PrinciplesStrip } from "@/components/landing-v2/V2PrinciplesStrip";
import { V2ClosingFooter } from "@/components/landing-v2/V2ClosingFooter";

export const metadata: Metadata = {
  title: "Metrica — Portfolio Intelligence That Stays in Sync",
  description:
    "Event-driven SaaS telemetry, matrix sales trends, AI deal screening, cap table allocation, and immutable financial governance.",
};

export default function LandingV2Page() {
  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <OrbitalHero />
      <main>
        <V2CockpitShowcase />
        <V2TelemetryRibbon />
        <V2WorkspaceTour />
        <V2PipelinesGovernance />
        <V2PrinciplesStrip />
      </main>
      <V2ClosingFooter />
      <VariantSwitcher active="v2" />
    </div>
  );
}
