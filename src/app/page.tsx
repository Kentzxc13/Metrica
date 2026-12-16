import type { Metadata } from "next";
import { getAuthContext } from "@/lib/auth/context";
import { OrbitalHero } from "@/components/landing/OrbitalHero";
import { V2CockpitShowcase } from "@/components/landing/V2CockpitShowcase";
import { V2TelemetryRibbon } from "@/components/landing/V2TelemetryRibbon";
import { V2WorkspaceTour } from "@/components/landing/V2WorkspaceTour";
import { V2PipelinesGovernance } from "@/components/landing/V2PipelinesGovernance";
import { V2PrinciplesStrip } from "@/components/landing/V2PrinciplesStrip";
import { V2ClosingFooter } from "@/components/landing/V2ClosingFooter";

export const metadata: Metadata = {
  title: "Metrica — Portfolio Intelligence That Stays in Sync",
  description:
    "Event-driven SaaS telemetry, matrix sales trends, AI deal screening, cap table allocation, and immutable financial governance.",
};

export default async function LandingPage() {
  const auth = await getAuthContext().catch(() => null);
  const isAuthenticated = Boolean(auth);

  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <OrbitalHero
        isAuthenticated={isAuthenticated}
        userInitials={auth?.profile.avatarInitials}
        workspaceName={auth?.workspace.name}
      />
      <main>
        <V2CockpitShowcase />
        <V2TelemetryRibbon />
        <V2WorkspaceTour />
        <V2PipelinesGovernance />
        <V2PrinciplesStrip />
      </main>
      <V2ClosingFooter isAuthenticated={isAuthenticated} />
    </div>
  );
}
