import { z } from "zod";

export interface PasswordRuleStatus {
  minLength: boolean;
  mixedCase: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
  score: number;
}

export function checkPasswordRules(password: string): PasswordRuleStatus {
  const minLength = password.length >= 10;
  const mixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const score = [minLength, mixedCase, hasNumber, hasSymbol].filter(Boolean).length;
  return { minLength, mixedCase, hasNumber, hasSymbol, score };
}

export const StrongPasswordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .max(128, "Password must be 128 characters or fewer.")
  .refine((v) => /[a-z]/.test(v) && /[A-Z]/.test(v), {
    message: "Include both uppercase and lowercase letters.",
  })
  .refine((v) => /[0-9]/.test(v), {
    message: "Include at least one number.",
  })
  .refine((v) => /[^A-Za-z0-9]/.test(v), {
    message: "Include at least one symbol (e.g. !@#$).",
  });

export const LoginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid work email address."),
  password: z.string().min(1, "Enter your password.").max(128),
});

export const SignupSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid work email address."),
  password: StrongPasswordSchema,
});

export const OnboardingSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(80),
  roleTitle: z.string().trim().min(2, "Enter your role or title.").max(80),
  workspaceName: z
    .string()
    .trim()
    .min(2, "Enter your fund or workspace name.")
    .max(80),
  company: z
    .object({
      name: z.string().trim().min(2).max(80),
      sector: z.string().trim().min(2).max(60),
      stage: z.string().trim().min(2).max(40).optional(),
      websiteDomain: z.string().trim().max(120).optional().nullable(),
      logoUrl: z.string().trim().max(2_000_000).optional().nullable(),
      logoTone: z.string().trim().max(20).optional().nullable(),
      initials: z.string().trim().max(2).optional().nullable(),
    })
    .optional()
    .nullable(),
});

export const ProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  roleTitle: z.string().trim().min(2).max(80).optional(),
  workspaceName: z.string().trim().min(2).max(80).optional(),
});

/**
 * Strictly validates an internal redirect path to prevent open redirects.
 * Only allows single-slash relative paths without backslashes, schemes,
 * control characters, or encoded double-slash bypasses.
 */
export function safeRedirectPath(
  raw: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (/[\x00-\x1f\x7f\\]/.test(trimmed)) return fallback;

  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return fallback;
  }
  if (!decoded.startsWith("/") || decoded.startsWith("//") || decoded.startsWith("/\\")) {
    return fallback;
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(decoded) || /[\x00-\x1f\x7f\\]/.test(decoded)) {
    return fallback;
  }

  return trimmed;
}

export function sanitizeGoogleAvatarUrl(
  url: string | null | undefined
): string | null {
  if (!url || typeof url !== "string") return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname !== "lh3.googleusercontent.com") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function deriveUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0] || "ME").slice(0, 2).toUpperCase();
}
