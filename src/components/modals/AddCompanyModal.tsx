"use client";

import React, { useEffect, useState } from "react";
import { CompanyAvatar } from "@/components/brand/CompanyAvatar";
import {
  ALLOWED_LOGO_TONES,
  computeCompanyInitials,
  sanitizeWebsiteDomain,
  type LogoTone,
} from "@/lib/brand/company-logos";
import type { Company } from "@/types/company";

interface AddCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceName: string;
  onCreated?: (company: Company) => void;
}

const SECTORS = [
  "Enterprise SaaS",
  "Fintech & Billing",
  "Developer Infrastructure",
  "AI & Data Platform",
  "Cybersecurity",
  "Commerce & Payments",
] as const;

const STAGES = [
  "Pre-Seed",
  "Seed",
  "Series A",
  "Series B+",
  "Growth / Public",
] as const;

const TONE_LABELS: Record<LogoTone, string> = {
  "#09090B": "Obsidian",
  "#1E293B": "Slate",
  "#064E3B": "Pine",
  "#3F3F46": "Graphite",
  "#44403C": "Stone",
};

const MAX_UPLOAD_BYTES = 1_000_000;
const ALLOWED_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export function AddCompanyModal({
  isOpen,
  onClose,
  workspaceName,
  onCreated,
}: AddCompanyModalProps) {
  const [name, setName] = useState("");
  const [websiteDomain, setWebsiteDomain] = useState("");
  const [sector, setSector] = useState<string>(SECTORS[0]);
  const [stage, setStage] = useState<string>("Seed");
  const [logoMode, setLogoMode] = useState<"auto" | "monogram" | "upload">("auto");
  const [customInitials, setCustomInitials] = useState("");
  const [logoTone, setLogoTone] = useState<LogoTone>("#09090B");
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [showPosition, setShowPosition] = useState(false);
  const [capitalInvested, setCapitalInvested] = useState("");
  const [ownershipPercent, setOwnershipPercent] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const displayName = name.trim() || "Untitled company";
  const cleanDomain = sanitizeWebsiteDomain(websiteDomain);
  const derivedInitials = computeCompanyInitials(displayName);
  const activeInitials =
    logoMode === "monogram" && customInitials.trim()
      ? customInitials.trim().slice(0, 2).toUpperCase()
      : derivedInitials;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setUploadError(
        "Only PNG, JPG, or WebP images are supported. SVG uploads are blocked."
      );
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError("Image must be 1 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setName("");
    setWebsiteDomain("");
    setSector(SECTORS[0]);
    setStage("Seed");
    setLogoMode("auto");
    setCustomInitials("");
    setLogoTone("#09090B");
    setUploadedDataUrl(null);
    setUploadError(null);
    setShowPosition(false);
    setCapitalInvested("");
    setOwnershipPercent("");
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg("Enter a company name (at least 2 characters).");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          sector,
          stage,
          websiteDomain: websiteDomain.trim() || null,
          logoMode,
          logoUrl: logoMode === "upload" ? uploadedDataUrl : null,
          logoTone,
          initials: activeInitials,
          capitalInvested: showPosition && capitalInvested ? capitalInvested : null,
          ownershipPercent: showPosition && ownershipPercent ? ownershipPercent : null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Unable to add portfolio company.");
        setIsSubmitting(false);
        return;
      }

      const created: Company = data.company;
      resetForm();
      setIsSubmitting(false);
      onCreated?.(created);
      onClose();
    } catch {
      setErrorMsg("Network error while creating company. Try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-company-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[580px] max-h-[90dvh] overflow-y-auto rounded-xl border border-[#E4E4E7] bg-white text-[#09090B] shadow-[0_16px_48px_-12px_rgba(9,9,11,0.18)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] px-6 py-5">
          <div>
            <h2
              id="add-company-title"
              className="text-lg font-semibold tracking-[-0.02em] text-[#09090B]"
            >
              Add portfolio company
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B]">
              Register a venture in your workspace. Brand marks resolve
              automatically with a clean startup fallback.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#E4E4E7] text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[75vh] space-y-5 overflow-y-auto px-6 py-5">
            {/* Live Identity Preview Strip (clean white mark, zero green pills) */}
            <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <CompanyAvatar
                  name={displayName}
                  initial={activeInitials}
                  websiteDomain={logoMode === "auto" ? cleanDomain : null}
                  logoUrl={logoMode === "upload" ? uploadedDataUrl : null}
                  logoTone={logoTone}
                  preferMonogram={logoMode === "monogram"}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#09090B]">
                      {displayName}
                    </p>
                    <span className="shrink-0 rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5 font-mono text-xs text-[#52525B]">
                      {stage}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#52525B]">
                    {cleanDomain
                      ? `${sector} — ${cleanDomain}`
                      : `${sector} — Private venture`}
                  </p>
                </div>
              </div>
            </div>

            {/* Core Identity Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="add-co-name"
                  className="mb-1.5 block text-xs font-medium text-[#09090B]"
                >
                  Company name
                </label>
                <input
                  id="add-co-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. PayPal or LatticeFlow Inc."
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                />
              </div>

              <div>
                <label
                  htmlFor="add-co-domain"
                  className="mb-1.5 block text-xs font-medium text-[#09090B]"
                >
                  Website domain{" "}
                  <span className="font-normal text-[#71717A]">(optional)</span>
                </label>
                <input
                  id="add-co-domain"
                  type="text"
                  value={websiteDomain}
                  onChange={(e) => setWebsiteDomain(e.target.value)}
                  placeholder="e.g. paypal.com"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                />
              </div>

              <div>
                <label
                  htmlFor="add-co-sector"
                  className="mb-1.5 block text-xs font-medium text-[#09090B]"
                >
                  Sector
                </label>
                <select
                  id="add-co-sector"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                >
                  {SECTORS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="add-co-stage"
                  className="mb-1.5 block text-xs font-medium text-[#09090B]"
                >
                  Investment stage
                </label>
                <select
                  id="add-co-stage"
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] transition-colors focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Company Mark Controls */}
            <div className="space-y-3 rounded-lg border border-[#E4E4E7] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#09090B]">
                  Company mark
                </span>
                <div className="inline-flex rounded-md border border-[#E4E4E7] bg-[#F4F4F5] p-0.5 text-xs">
                  {(
                    [
                      { id: "auto", label: "Auto-detect" },
                      { id: "monogram", label: "Monogram" },
                      { id: "upload", label: "Upload image" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setLogoMode(tab.id)}
                      className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors ${
                        logoMode === tab.id
                          ? "bg-white text-[#09090B] shadow-2xs"
                          : "text-[#52525B] hover:text-[#09090B]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {logoMode === "auto" && (
                <p className="text-xs leading-5 text-[#52525B]">
                  Matches official local brand SVGs first (PayPal, Stripe,
                  Linear, Figma, Notion, Shopify, Coinbase, Vercel, Anthropic,
                  Airbnb), then safely resolves a public domain icon when a
                  website is supplied, or generates a startup monogram.
                </p>
              )}

              {logoMode === "monogram" && (
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-2.5">
                    <label
                      htmlFor="add-co-initials"
                      className="text-xs text-[#52525B]"
                    >
                      Initials
                    </label>
                    <input
                      id="add-co-initials"
                      type="text"
                      maxLength={2}
                      value={customInitials || derivedInitials}
                      onChange={(e) =>
                        setCustomInitials(
                          e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
                        )
                      }
                      className="h-8 w-14 rounded-md border border-[#E4E4E7] bg-white px-2 text-center font-mono text-xs font-semibold uppercase text-[#09090B] focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#52525B]">Badge tone</span>
                    <div className="flex items-center gap-1.5">
                      {ALLOWED_LOGO_TONES.map((tone) => (
                        <button
                          key={tone}
                          type="button"
                          onClick={() => setLogoTone(tone)}
                          title={TONE_LABELS[tone]}
                          aria-label={`Select ${TONE_LABELS[tone]} tone`}
                          style={{ backgroundColor: tone }}
                          className={`h-6 w-6 cursor-pointer rounded-md ${
                            logoTone === tone
                              ? "ring-2 ring-[#09090B] ring-offset-1"
                              : ""
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {logoMode === "upload" && (
                <div>
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-4 py-4 text-center transition-colors hover:border-[#09090B]">
                    <span className="text-xs font-medium text-[#09090B]">
                      {uploadedDataUrl
                        ? "Replace uploaded PNG, JPG, or WebP logo"
                        : "Select PNG, JPG, or WebP logo"}
                    </span>
                    <span className="mt-0.5 text-xs text-[#71717A]">
                      Max 1 MB. SVG uploads are blocked to prevent script
                      injection.
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                  {uploadError && (
                    <p className="mt-2 text-xs text-[#E11D48]">{uploadError}</p>
                  )}
                </div>
              )}
            </div>

            {/* Optional Initial Shareholder Position */}
            <div className="rounded-lg border border-[#E4E4E7]">
              <button
                type="button"
                onClick={() => setShowPosition((p) => !p)}
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-xs font-medium text-[#09090B] transition-colors hover:bg-[#FAFAFA]"
              >
                <span>
                  Initial shareholder position{" "}
                  <span className="font-normal text-[#71717A]">
                    (optional — seeds Cap table)
                  </span>
                </span>
                <span className="font-mono text-[#71717A]">
                  {showPosition ? "Hide" : "+ Add"}
                </span>
              </button>

              {showPosition && (
                <div className="grid grid-cols-1 gap-3 border-t border-[#F4F4F5] px-4 py-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="add-co-invested"
                      className="mb-1.5 block text-xs font-medium text-[#09090B]"
                    >
                      Capital invested (USD)
                    </label>
                    <input
                      id="add-co-invested"
                      type="text"
                      inputMode="decimal"
                      value={capitalInvested}
                      onChange={(e) => setCapitalInvested(e.target.value)}
                      placeholder="250,000"
                      className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 font-mono text-sm text-[#09090B] tabular-nums placeholder:text-[#A1A1AA] focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="add-co-equity"
                      className="mb-1.5 block text-xs font-medium text-[#09090B]"
                    >
                      Ownership stake (%)
                    </label>
                    <input
                      id="add-co-equity"
                      type="text"
                      inputMode="decimal"
                      value={ownershipPercent}
                      onChange={(e) => setOwnershipPercent(e.target.value)}
                      placeholder="4.50"
                      className="h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 font-mono text-sm text-[#09090B] tabular-nums placeholder:text-[#A1A1AA] focus:border-[#09090B] focus:outline-none focus:ring-1 focus:ring-[#09090B]"
                    />
                  </div>
                </div>
              )}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2.5 text-xs text-[#9F1239]"
              >
                {errorMsg}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] bg-[#FAFAFA] px-6 py-4">
            <span className="font-mono text-xs text-[#71717A]">
              Scoped to {workspaceName}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="h-9 cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-9 cursor-pointer rounded-md bg-[#09090B] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Adding..." : "Add to portfolio"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
