import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth/context";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const metadata: Metadata = {
  title: "Workspace setup — Metrica",
  description: "Configure your isolated Metrica fund workspace.",
};

export default async function OnboardingPage() {
  const auth = await getAuthContext();
  if (!auth) {
    redirect("/login?next=/onboarding");
  }

  if (auth.profile.onboardingCompleted) {
    redirect("/dashboard");
  }

  return (
    <OnboardingWizard
      email={auth.user.email}
      initialFullName={auth.profile.fullName}
      initialRoleTitle={auth.profile.roleTitle}
      initialWorkspaceName={auth.workspace.name}
    />
  );
}
