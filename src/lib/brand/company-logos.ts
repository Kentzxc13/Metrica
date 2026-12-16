export type BrandMarkKey =
  | "metrica"
  | "cloudnest"
  | "acquiredflow"
  | "payloop"
  | "nimbuspay"
  | "quickbill"
  | "cybershield"
  | "flowops"
  | "datasync"
  | "pulseai";

export interface KnownBrandLogo {
  kind: "local-svg" | "brand-mark";
  src?: string;
  markKey?: BrandMarkKey;
  /** True when the asset is a wide wordmark rather than a square icon */
  isWordmark?: boolean;
}

/**
 * 100% authentic brand logo catalog backed directly by official SVG assets
 * under public/logos/ and BrandMarks.tsx (never hand-drawn approximations).
 */
export const KNOWN_BRAND_LOGOS: Record<string, KnownBrandLogo> = {
  paypal: {
    kind: "local-svg",
    src: "/logos/paypal-wordmark.svg",
    isWordmark: true,
  },
  stripe: {
    kind: "local-svg",
    src: "/logos/stripe.svg",
  },
  linear: {
    kind: "local-svg",
    src: "/logos/linear.svg",
  },
  figma: {
    kind: "local-svg",
    src: "/logos/figma.svg",
  },
  notion: {
    kind: "local-svg",
    src: "/logos/notion.svg",
  },
  anthropic: {
    kind: "local-svg",
    src: "/logos/anthropic.svg",
  },
  coinbase: {
    kind: "local-svg",
    src: "/logos/coinbase.svg",
  },
  openai: {
    kind: "local-svg",
    src: "/logos/openai.svg",
  },
  airbnb: {
    kind: "local-svg",
    src: "/logos/airbnb-wordmark.svg",
    isWordmark: true,
  },
  shopify: {
    kind: "local-svg",
    src: "/logos/shopify-wordmark.svg",
    isWordmark: true,
  },
  vercel: {
    kind: "local-svg",
    src: "/logos/vercel-wordmark.svg",
    isWordmark: true,
  },
  ycombinator: {
    kind: "local-svg",
    src: "/logos/ycombinator.svg",
  },
  metrica: {
    kind: "brand-mark",
    markKey: "metrica",
  },
  cloudnest: {
    kind: "brand-mark",
    markKey: "cloudnest",
  },
  acquiredflow: {
    kind: "brand-mark",
    markKey: "acquiredflow",
  },
  payloop: {
    kind: "brand-mark",
    markKey: "payloop",
  },
  nimbuspay: {
    kind: "brand-mark",
    markKey: "nimbuspay",
  },
  quickbill: {
    kind: "brand-mark",
    markKey: "quickbill",
  },
  cybershield: {
    kind: "brand-mark",
    markKey: "cybershield",
  },
  flowops: {
    kind: "brand-mark",
    markKey: "flowops",
  },
  datasync: {
    kind: "brand-mark",
    markKey: "datasync",
  },
  pulseai: {
    kind: "brand-mark",
    markKey: "pulseai",
  },
};

export const ALLOWED_LOGO_TONES = [
  "#09090B",
  "#1E293B",
  "#064E3B",
  "#3F3F46",
  "#44403C",
] as const;

export type LogoTone = (typeof ALLOWED_LOGO_TONES)[number];

export function normalizeLogoTone(tone: string | null | undefined): LogoTone {
  if (tone && (ALLOWED_LOGO_TONES as readonly string[]).includes(tone)) {
    return tone as LogoTone;
  }
  return "#09090B";
}

/**
 * Strictly sanitizes a website domain into a public lowercase hostname.
 * Rejects IPs, localhost, internal TLDs, ports, and non-HTTP schemes to prevent SSRF.
 */
export function sanitizeWebsiteDomain(
  raw: string | null | undefined
): string | null {
  if (!raw || typeof raw !== "string") return null;
  let value = raw.trim().toLowerCase();
  if (!value) return null;

  // Block dangerous schemes upfront
  if (/^(javascript|data|file|ftp|vbscript):/i.test(value)) return null;

  // Strip optional http/https scheme
  value = value.replace(/^https?:\/\//, "");
  // Strip path, query, hash
  value = value.split(/[/?#]/)[0] ?? "";
  // Strip leading www.
  value = value.replace(/^www\./, "");

  // Reject ports, brackets (IPv6), credentials, or whitespace
  if (!value || /[:@\s[\]]/.test(value)) return null;

  // Reject raw IPv4 addresses
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(value)) return null;

  // Reject localhost / local internal domains
  if (
    value === "localhost" ||
    value.endsWith(".localhost") ||
    value.endsWith(".local") ||
    value.endsWith(".internal")
  ) {
    return null;
  }

  // Strict RFC-style public hostname with at least one dot and alphabetic TLD >= 2 chars
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,24}$/.test(value)) {
    return null;
  }

  return value;
}

const MAX_DATA_URL_LENGTH = 1_400_000; // ~1 MB binary raster image base64-encoded

/**
 * Validates company logo URLs strictly:
 * 1. Allowlisted local /logos/<file>.svg paths (no path traversal)
 * 2. Verified Google public favicon endpoint with sanitized domain
 * 3. Safe raster data URLs (PNG/JPEG/WebP only — SVG strictly rejected to prevent Stored XSS)
 */
export function validateCompanyLogoUrl(
  url: string | null | undefined
): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // 1. Local brand asset allowlist
  if (trimmed.startsWith("/logos/")) {
    if (trimmed.includes("..") || trimmed.includes("\\")) return null;
    const isKnown = Object.values(KNOWN_BRAND_LOGOS).some(
      (b) => b.kind === "local-svg" && b.src === trimmed
    );
    return isKnown ? trimmed : null;
  }

  // 2. Safe raster data URI (PNG, JPEG, WebP only — NEVER SVG)
  if (trimmed.startsWith("data:")) {
    if (trimmed.length > MAX_DATA_URL_LENGTH) return null;
    if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
      return trimmed;
    }
    return null;
  }

  // 3. Verified public favicon URL only
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    if (
      parsed.hostname === "www.google.com" &&
      parsed.pathname === "/s2/favicons"
    ) {
      const domainParam = sanitizeWebsiteDomain(parsed.searchParams.get("domain"));
      if (!domainParam) return null;
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domainParam)}&sz=128`;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Computes clean 2-letter uppercase initials for startups, ignoring common corporate suffixes
 * and preserving CamelCase compound words (e.g. LatticeFlow Inc. -> LF, QuickBill SaaS -> QB).
 */
export function computeCompanyInitials(name: string): string {
  const cleaned = name
    .replace(/\b(inc|llc|ltd|corp|corporation|saas|labs|technologies|tech|platform|gateway|tool|co)\b\.?/gi, "")
    .trim();

  if (!cleaned) return "CO";

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  const single = words[0];
  // Check CamelCase uppercase letters (e.g. LatticeFlow -> LF, QuickBill -> QB)
  const caps = single.match(/[A-Z]/g);
  if (caps && caps.length >= 2) {
    return (caps[0] + caps[1]).toUpperCase();
  }

  return single.slice(0, 2).toUpperCase();
}

export interface ResolvedCompanyLogo {
  kind: "local-svg" | "brand-mark" | "domain-favicon" | "custom-image" | "monogram";
  src?: string;
  markKey?: BrandMarkKey;
  isWordmark?: boolean;
  initials: string;
}

export function resolveCompanyLogo(input: {
  name: string;
  initial?: string | null;
  websiteDomain?: string | null;
  logoUrl?: string | null;
  preferMonogram?: boolean;
}): ResolvedCompanyLogo {
  const initials =
    (input.initial && input.initial.trim().slice(0, 2).toUpperCase()) ||
    computeCompanyInitials(input.name);

  if (input.preferMonogram) {
    return { kind: "monogram", initials };
  }

  // 1. Explicit validated custom/uploaded/stored logoUrl
  const validStored = validateCompanyLogoUrl(input.logoUrl);
  if (validStored) {
    if (validStored.startsWith("/logos/")) {
      const matched = Object.values(KNOWN_BRAND_LOGOS).find(
        (b) => b.src === validStored
      );
      return {
        kind: "local-svg",
        src: validStored,
        isWordmark: matched?.isWordmark,
        initials,
      };
    }
    if (validStored.startsWith("https://www.google.com/s2/favicons")) {
      return { kind: "domain-favicon", src: validStored, initials };
    }
    return { kind: "custom-image", src: validStored, initials };
  }

  // 2. Built-in authentic brand library lookup by normalized company name or domain root
  const normalizedName = input.name
    .toLowerCase()
    .replace(/\b(inc|llc|ltd|corp|saas|platform|gateway|technologies|co)\b\.?/g, "")
    .replace(/[^a-z0-9]/g, "");

  const cleanDomain = sanitizeWebsiteDomain(input.websiteDomain);
  const domainRoot = cleanDomain ? cleanDomain.split(".")[0] : "";

  const matchedBrand =
    KNOWN_BRAND_LOGOS[normalizedName] ??
    (domainRoot ? KNOWN_BRAND_LOGOS[domainRoot] : undefined);

  if (matchedBrand) {
    return {
      kind: matchedBrand.kind,
      src: matchedBrand.src,
      markKey: matchedBrand.markKey,
      isWordmark: matchedBrand.isWordmark,
      initials,
    };
  }

  // 3. Valid public website domain -> Google favicon endpoint
  if (cleanDomain) {
    return {
      kind: "domain-favicon",
      src: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(cleanDomain)}&sz=128`,
      initials,
    };
  }

  // 4. Guaranteed clean startup monogram fallback
  return { kind: "monogram", initials };
}
