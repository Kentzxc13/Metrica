import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { HeroSection } from "@/components/landing/HeroSection";
import { MetricStrip } from "@/components/landing/MetricStrip";
import { PinnedTelemetryStage } from "@/components/landing/PinnedTelemetryStage";
import { CapabilitiesBento } from "@/components/landing/CapabilitiesBento";
import { ClosingCta } from "@/components/landing/ClosingCta";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { VariantSwitcher } from "@/components/landing/VariantSwitcher";

export const metadata: Metadata = {
  title: "Metrica — Financial Precision for Modern Venture Portfolios",
  description:
    "Real-time SaaS telemetry, AI deal screening, cap table modeling, and immutable ledger governance in a single executive workspace.",
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B]">
      <LandingNav />
      <main>
        <HeroSection />
        <MetricStrip />
        <PinnedTelemetryStage />
        <CapabilitiesBento />
        <ClosingCta />
      </main>
      <LandingFooter />
      <VariantSwitcher active="v1" />
    </div>
  );
}
