import React from "react";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth/context";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loadWorkspaceCompanies } from "@/lib/companies-server";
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

  const supabase = await createSupabaseServerClient();
  const { companies, error } = await loadWorkspaceCompanies(
    supabase,
    auth.workspace.id
  );
  const initialCompanies = error ? undefined : companies;

  return (
    <DashboardShell
      key={`${auth.user.id}:${auth.workspace.id}`}
      initialAuth={auth}
      initialCompanies={initialCompanies}
    >
      {children}
    </DashboardShell>
  );
}
