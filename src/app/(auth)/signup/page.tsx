import type { Metadata } from "next";
import Link from "next/link";
import { MetricaLogo } from "@/components/brand/BrandMarks";

export const metadata: Metadata = {
  title: "Get Started — Metrica",
  description: "Create your Metrica venture portfolio intelligence workspace.",
};

export default function SignupPage() {
  return (
    <main className="w-full max-w-md">
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-8 shadow-[0_12px_36px_-14px_rgba(9,9,11,0.08)]">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
        >
          <MetricaLogo className="h-7 w-7 shrink-0" />
          <span className="text-sm font-semibold tracking-[-0.02em] text-[#09090B]">
            Metrica
          </span>
        </Link>

        <h1 className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
          Create your Metrica workspace
        </h1>
        <p className="mt-2 text-sm text-[#52525B]">
          Account onboarding is being wired next. You can explore the live portfolio workspace
          in the meantime.
        </p>

        <div className="mt-6 space-y-3">
          <Link
            href="/dashboard"
            className="flex h-11 w-full items-center justify-center rounded-full bg-[#09090B] px-5 text-sm font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            Explore Live Dashboard →
          </Link>
          <Link
            href="/"
            className="flex h-10 w-full items-center justify-center rounded-full border border-[#E4E4E7] bg-white px-5 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#FAFAFA] hover:text-[#09090B]"
          >
            ← Back to Home
          </Link>
        </div>

        <p className="mt-6 border-t border-[#F4F4F5] pt-5 text-center text-xs text-[#52525B]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#059669] hover:text-[#09090B]">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
