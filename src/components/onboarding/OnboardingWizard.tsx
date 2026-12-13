"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MetricaLogo } from "@/components/brand/BrandMarks";
import { CompanyAvatar } from "@/components/brand/CompanyAvatar";
import { signoutAction } from "@/lib/auth/actions";
import { sanitizeWebsiteDomain } from "@/lib/brand/company-logos";

interface OnboardingWizardProps {
  email: string;
  initialFullName: string;
  initialRoleTitle: string;
  initialWorkspaceName: string;
}

const SECTORS = [
  "Enterprise SaaS",
  "Fintech & Billing",
  "Developer Infrastructure",
  "AI & Data Platform",
  "Cybersecurity",
  "Commerce & Payments",
] as const;

export function OnboardingWizard({
  email,
  initialFullName,
  initialRoleTitle,
  initialWorkspaceName,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);

  const [fullName, setFullName] = useState(initialFullName);
  const [roleTitle, setRoleTitle] = useState(initialRoleTitle);
  const [workspaceName, setWorkspaceName] = useState(initialWorkspaceName);

  const [companyName, setCompanyName] = useState("");
  const [companyDomain, setCompanyDomain] = useState("");
  const [companySector, setCompanySector] = useState<string>(SECTORS[0]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleContinueStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (fullName.trim().length < 2) {
      setErrorMsg("Enter your full name.");
      return;
    }
    if (roleTitle.trim().length < 2) {
      setErrorMsg("Enter your role or title.");
      return;
    }
    if (workspaceName.trim().length < 2) {
      setErrorMsg("Enter your fund or workspace name.");
      return;
    }
    setStep(2);
  };

  const finishOnboarding = async (includeCompany: boolean) => {
    setErrorMsg(null);
    if (includeCompany && companyName.trim().length < 2) {
      setErrorMsg(
        "Enter a company name, or select Skip for now to open your empty workspace."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          roleTitle: roleTitle.trim(),
          workspaceName: workspaceName.trim(),
          company:
            includeCompany && companyName.trim().length >= 2
              ? {
                  name: companyName.trim(),
                  sector: companySector,
                  stage: "Seed",
                  websiteDomain: companyDomain.trim() || null,
                }
              : null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Could not complete workspace setup.");
        setIsSubmitting(false);
        return;
      }

      router.push("/dashboard?welcome=1");
      router.refresh();
    } catch {
      setErrorMsg("Network error while saving setup. Please try again.");
      setIsSubmitting(false);
    }
  };

  const cleanDomain = sanitizeWebsiteDomain(companyDomain);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B]">
      {/* Quiet Top Bar */}
      <header className="flex items-center justify-between border-b border-[#E4E4E7] bg-white px-6 py-4">
        <div className="flex items-center gap-2.5">
          <MetricaLogo className="h-6 w-6 shrink-0" />
          <span className="text-sm font-semibold tracking-[-0.02em] text-[#09090B]">
            Metrica
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="hidden text-[#71717A] sm:inline">{email}</span>
          <form action={signoutAction}>
            <button
              type="submit"
              className="cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      {/* Focused Setup Stage */}
      <main className="mx-auto max-w-[540px] px-6 py-12 sm:py-16">
        {/* Step Indicator */}
        <div className="mb-8 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="flex cursor-pointer items-center gap-2 text-xs font-medium"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-white tabular-nums ${
                step === 2 ? "bg-[#059669]" : "bg-[#09090B]"
              }`}
            >
              1
            </span>
            <span className={step === 1 ? "text-[#09090B]" : "text-[#52525B]"}>
              Fund &amp; profile
            </span>
          </button>
          <div className="h-px flex-1 bg-[#E4E4E7]" />
          <div className="flex items-center gap-2 text-xs font-medium">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full font-mono tabular-nums ${
                step === 2
                  ? "bg-[#09090B] text-white"
                  : "border border-[#D4D4D8] bg-white text-[#71717A]"
              }`}
            >
              2
            </span>
            <span className={step === 2 ? "text-[#09090B]" : "text-[#71717A]"}>
              First portfolio company
            </span>
          </div>
        </div>

        {/* Step 1: Fund & Identity */}
        {step === 1 && (
          <form
            onSubmit={handleContinueStep1}
            className="rounded-lg border border-[#E4E4E7] bg-white p-6 sm:p-8"
          >
            <h1 className="text-[22px] font-semibold leading-[28px] tracking-[-0.025em] text-[#09090B]">
              Set up your fund workspace
            </h1>
            <p className="mt-2 text-sm leading-5 text-[#52525B]">
              These details label your workspace header, governance records, and
              partner profile.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="ob-full-name"
                  className="mb-1.5 block text-xs font-medium text-[#09090B]"
                >
                  Full name
                </label>
                <input
                  id="ob-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                />
              </div>

              <div>
                <label
                  htmlFor="ob-role-title"
                  className="mb-1.5 block text-xs font-medium text-[#09090B]"
                >
                  Role or title
                </label>
                <input
                  id="ob-role-title"
                  type="text"
                  required
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="General Partner"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                />
              </div>

              <div>
                <label
                  htmlFor="ob-workspace-name"
                  className="mb-1.5 block text-xs font-medium text-[#09090B]"
                >
                  Fund or firm name
                </label>
                <input
                  id="ob-workspace-name"
                  type="text"
                  required
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Northstar Ventures Fund I"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                />
                <p className="mt-1.5 text-xs text-[#71717A]">
                  You can rename this anytime in System settings.
                </p>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2.5 text-xs text-[#9F1239]"
              >
                {errorMsg}
              </div>
            )}

            <div className="mt-8 flex items-center justify-end border-t border-[#F4F4F5] pt-5">
              <button
                type="submit"
                className="h-9 cursor-pointer rounded-md bg-[#09090B] px-4 text-sm font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                Continue
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Optional First Portfolio Company */}
        {step === 2 && (
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-[22px] font-semibold leading-[28px] tracking-[-0.025em] text-[#09090B]">
                Add your first portfolio company
              </h1>
              <span className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 font-mono text-xs text-[#52525B]">
                Optional
              </span>
            </div>
            <p className="mt-2 text-sm leading-5 text-[#52525B]">
              Register a company now with automatic brand mark detection, or
              skip to explore your empty workspace first.
            </p>

            {/* Live compact preview when user types a company name */}
            {companyName.trim().length > 0 && (
              <div className="mt-5 flex items-center gap-3 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3">
                <CompanyAvatar
                  name={companyName.trim()}
                  websiteDomain={cleanDomain}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#09090B]">
                    {companyName.trim()}
                  </p>
                  <p className="truncate text-xs text-[#52525B]">
                    {cleanDomain
                      ? `${companySector} — ${cleanDomain}`
                      : companySector}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ob-co-name"
                    className="mb-1.5 block text-xs font-medium text-[#09090B]"
                  >
                    Company name
                  </label>
                  <input
                    id="ob-co-name"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. PayPal or LatticeFlow"
                    className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ob-co-domain"
                    className="mb-1.5 block text-xs font-medium text-[#09090B]"
                  >
                    Website domain
                  </label>
                  <input
                    id="ob-co-domain"
                    type="text"
                    value={companyDomain}
                    onChange={(e) => setCompanyDomain(e.target.value)}
                    placeholder="paypal.com (optional)"
                    className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ob-co-sector"
                  className="mb-1.5 block text-xs font-medium text-[#09090B]"
                >
                  Sector
                </label>
                <select
                  id="ob-co-sector"
                  value={companySector}
                  onChange={(e) => setCompanySector(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                >
                  {SECTORS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2.5 text-xs text-[#9F1239]"
              >
                {errorMsg}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#F4F4F5] pt-5">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={isSubmitting}
                className="h-9 cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                Back
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => finishOnboarding(false)}
                  className="h-9 cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] disabled:opacity-60"
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => finishOnboarding(true)}
                  className="h-9 cursor-pointer rounded-md bg-[#09090B] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] disabled:opacity-60"
                >
                  {isSubmitting ? "Saving..." : "Save and open workspace"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
