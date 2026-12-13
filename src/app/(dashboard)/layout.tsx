import React from "react";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth/context";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default async function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthContext();
  if (!auth) {
    redirect("/login");
  }

  if (!auth.profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  return (
    <DashboardShell key={`${auth.user.id}:${auth.workspace.id}`} initialAuth={auth}>
      {children}
    </DashboardShell>
  );
}
