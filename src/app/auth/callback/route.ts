import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeRedirectPath, sanitizeGoogleAvatarUrl } from "@/lib/auth/security";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeRedirectPath(searchParams.get("next"), "/dashboard");

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    console.error("[Metrica Auth] Callback exchange failed:", error?.message);
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  // Sync allowlisted Google profile photo if present and not yet stored
  const metaAvatar =
    typeof data.user.user_metadata?.avatar_url === "string"
      ? sanitizeGoogleAvatarUrl(data.user.user_metadata.avatar_url)
      : null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed, avatar_url")
    .eq("id", data.user.id)
    .maybeSingle();

  if (metaAvatar && profile && !profile.avatar_url) {
    await supabase
      .from("profiles")
      .update({ avatar_url: metaAvatar, updated_at: new Date().toISOString() })
      .eq("id", data.user.id);
  }

  if (!profile || !profile.onboarding_completed) {
    return NextResponse.redirect(`${origin}/onboarding`);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
