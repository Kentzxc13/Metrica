"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  LoginSchema,
  SignupSchema,
  safeRedirectPath,
} from "@/lib/auth/security";
import { checkAuthRateLimit } from "@/lib/auth/rate-limit";

export interface AuthActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  requiresEmailConfirmation?: boolean;
  email?: string;
  message?: string;
}

async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return h.get("x-real-ip") || "unknown";
}

async function getRequestOrigin(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin && /^https?:\/\//i.test(origin)) return origin;
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawEmail = String(formData.get("email") ?? "");
  const rawPassword = String(formData.get("password") ?? "");
  const nextPath = safeRedirectPath(String(formData.get("next") ?? "/dashboard"));

  const parsed = LoginSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      error: "Check your email and password and try again.",
    };
  }

  const ip = await getClientIp();
  const rate = checkAuthRateLimit(`login:${ip}:${parsed.data.email}`, {
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) {
    return {
      error: `Too many sign-in attempts. Try again in ${rate.retryAfterSeconds} seconds.`,
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    // Always return a generic message to prevent account enumeration
    return {
      error: "Invalid email or password. Check your credentials and try again.",
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profile && !profile.onboarding_completed) {
    redirect("/onboarding");
  }

  redirect(nextPath);
}

export async function signupAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawFullName = String(formData.get("fullName") ?? "");
  const rawEmail = String(formData.get("email") ?? "");
  const rawPassword = String(formData.get("password") ?? "");

  const parsed = SignupSchema.safeParse({
    fullName: rawFullName,
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      error: "Review the highlighted fields before creating your workspace.",
    };
  }

  const ip = await getClientIp();
  const rate = checkAuthRateLimit(`signup:${ip}:${parsed.data.email}`, {
    limit: 6,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) {
    return {
      error: `Too many registration attempts. Try again in ${rate.retryAfterSeconds} seconds.`,
    };
  }

  const origin = await getRequestOrigin();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
      data: {
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    console.error("[Metrica Auth] Signup error:", error.message);
    if (error.message.toLowerCase().includes("already registered")) {
      return {
        error: "Unable to create account with this email. Try signing in instead.",
      };
    }
    return {
      error: "Could not create your workspace right now. Please try again.",
    };
  }

  // When email confirmation is enabled, Supabase returns a user with no active session
  if (data.user && !data.session) {
    return {
      requiresEmailConfirmation: true,
      email: parsed.data.email,
    };
  }

  redirect("/onboarding");
}

export async function resendVerificationAction(
  email: string
): Promise<{ success: boolean; message: string }> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) {
    return { success: false, message: "Enter a valid email address." };
  }

  const ip = await getClientIp();
  const rate = checkAuthRateLimit(`resend:${ip}:${normalized}`, {
    limit: 3,
    windowMs: 5 * 60 * 1000,
  });
  if (!rate.allowed) {
    return {
      success: false,
      message: `Please wait ${rate.retryAfterSeconds} seconds before requesting another email.`,
    };
  }

  const origin = await getRequestOrigin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: normalized,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    console.error("[Metrica Auth] Resend verification error:", error.message);
  }

  return {
    success: true,
    message: "If an unverified account exists for this email, a fresh link has been sent.",
  };
}

export async function signoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
