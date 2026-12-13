import { z } from "zod";
import {
  ALLOWED_LOGO_TONES,
  computeCompanyInitials,
  resolveCompanyLogo,
  sanitizeWebsiteDomain,
  validateCompanyLogoUrl,
  type LogoTone,
} from "@/lib/brand/company-logos";

const CreateCompanyBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters.")
    .max(80, "Company name must be 80 characters or fewer."),
  sector: z
    .string()
    .trim()
    .min(2, "Select a sector.")
    .max(60)
    .default("Enterprise SaaS"),
  stage: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .default("Seed"),
  websiteDomain: z.string().trim().max(160).optional().nullable(),
  logoMode: z.enum(["auto", "monogram", "upload"]).optional().default("auto"),
  logoUrl: z.string().trim().max(1_500_000).optional().nullable(),
  logoTone: z.string().trim().optional().nullable(),
  initials: z.string().trim().max(2).optional().nullable(),
  capitalInvested: z
    .union([z.number(), z.string()])
    .optional()
    .nullable(),
  ownershipPercent: z
    .union([z.number(), z.string()])
    .optional()
    .nullable(),
});

export interface ValidatedCompanyCreate {
  name: string;
  type: string;
  stage: string;
  initial: string;
  websiteDomain: string | null;
  logoUrl: string | null;
  logoTone: LogoTone;
  capitalInvested: number | null;
  ownershipPercent: number | null;
}

export type ParseCreateCompanyResult =
  | { success: true; data: ValidatedCompanyCreate }
  | { success: false; error: string };

function parseOptionalNumber(val: number | string | null | undefined): number | null | "invalid" {
  if (val === undefined || val === null || val === "") return null;
  const cleaned = typeof val === "string" ? val.replace(/[$,%\s,]/g, "") : String(val);
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return "invalid";
  return num;
}

export function parseCreateCompanyInput(body: unknown): ParseCreateCompanyResult {
  const parsed = CreateCompanyBodySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { success: false, error: firstIssue?.message || "Invalid company input." };
  }

  const input = parsed.data;

  // Validate websiteDomain if provided
  let cleanDomain: string | null = null;
  if (input.websiteDomain && input.websiteDomain.trim().length > 0) {
    cleanDomain = sanitizeWebsiteDomain(input.websiteDomain);
    if (!cleanDomain) {
      return {
        success: false,
        error: "Enter a valid public website domain (for example, paypal.com).",
      };
    }
  }

  // Validate logoTone strictly against allowlist
  let logoTone: LogoTone = "#09090B";
  if (input.logoTone && input.logoTone.trim().length > 0) {
    if (!(ALLOWED_LOGO_TONES as readonly string[]).includes(input.logoTone.trim())) {
      return { success: false, error: "Invalid monogram tone selected." };
    }
    logoTone = input.logoTone.trim() as LogoTone;
  }

  // Compute safe initials
  const rawInitial = input.initials?.trim().replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const initial =
    rawInitial && rawInitial.length >= 1
      ? rawInitial.slice(0, 2)
      : computeCompanyInitials(input.name);

  // Resolve & strictly validate logoUrl based on logoMode
  let finalLogoUrl: string | null = null;
  if (input.logoMode === "upload") {
    if (input.logoUrl) {
      finalLogoUrl = validateCompanyLogoUrl(input.logoUrl);
      if (!finalLogoUrl) {
        return {
          success: false,
          error: "Only PNG, JPG, or WebP images under 1 MB are permitted.",
        };
      }
    }
  } else if (input.logoMode === "monogram") {
    finalLogoUrl = null;
  } else {
    // Auto-detect: match local official SVG first, or sanitized domain favicon, else null (monogram)
    const resolved = resolveCompanyLogo({
      name: input.name,
      initial,
      websiteDomain: cleanDomain,
      logoUrl: null,
    });
    if (resolved.kind === "local-svg" || resolved.kind === "domain-favicon") {
      finalLogoUrl = resolved.src ?? null;
    } else {
      finalLogoUrl = null;
    }
  }

  // Optional shareholder position
  const cap = parseOptionalNumber(input.capitalInvested);
  if (cap === "invalid" || (cap !== null && (cap < 0 || cap > 10_000_000_000))) {
    return { success: false, error: "Capital invested must be a valid non-negative amount." };
  }

  const eq = parseOptionalNumber(input.ownershipPercent);
  if (eq === "invalid" || (eq !== null && (eq < 0 || eq > 100))) {
    return { success: false, error: "Ownership stake must be between 0% and 100%." };
  }

  return {
    success: true,
    data: {
      name: input.name,
      type: input.sector,
      stage: input.stage,
      initial,
      websiteDomain: cleanDomain,
      logoUrl: finalLogoUrl,
      logoTone,
      capitalInvested: cap,
      ownershipPercent: eq,
    },
  };
}
