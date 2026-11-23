import type { Metadata } from "next";
import { OrbitalHero } from "@/components/landing/OrbitalHero";
import { VariantSwitcher } from "@/components/landing/VariantSwitcher";

export const metadata: Metadata = {
  title: "Metrica — Portfolio Intelligence (V2 Orbital Hero)",
  description:
    "Reference-inspired orbital hero variant for Metrica featuring live Matrix Cell-Block telemetry and GSAP choreography.",
};

export default function LandingV2Page() {
  return (
    <>
      <OrbitalHero />
      <VariantSwitcher active="v2" />
    </>
  );
}
