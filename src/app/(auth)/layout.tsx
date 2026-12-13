import React from "react";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth/context";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthContext();
  if (auth) {
    if (!auth.profile.onboardingCompleted) {
      redirect("/onboarding");
    }
    redirect("/dashboard");
  }

  return <>{children}</>;
}
