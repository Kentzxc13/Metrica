import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { safeRedirectPath } from "@/lib/auth/security";

export const metadata: Metadata = {
  title: "Sign in — Metrica",
  description: "Sign in to your Metrica venture portfolio workspace.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeRedirectPath(params.next, "/dashboard");

  return (
    <AuthSplitShell mode="login">
      <LoginForm nextPath={nextPath} callbackError={params.error ?? null} />
    </AuthSplitShell>
  );
}
