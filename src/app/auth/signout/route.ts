import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  const { origin } = new URL(request.url);
  return NextResponse.redirect(`${origin}/login`, { status: 303 });
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method not allowed. Use POST to sign out." },
    { status: 405, headers: { Allow: "POST" } }
  );
}
