import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Create account — Metrica",
  description: "Create an isolated Metrica venture portfolio intelligence workspace.",
};

export default function SignupPage() {
  return (
    <AuthSplitShell mode="signup">
      <SignupForm />
    </AuthSplitShell>
  );
}
