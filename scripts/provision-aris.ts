/**
 * One-time admin script to provision Aris Vance (aris.vance@metrica.io)
 * and bind the account as owner of Metrica Syndicate Fund IV.
 *
 * Usage:
 *   $env:ARIS_INITIAL_PASSWORD="<strong-password>"
 *   npx tsx scripts/provision-aris.ts
 *
 * Never commit passwords to git.
 */
import { readFileSync } from "fs";
import { resolve } from "path";
import { createClient } from "@supabase/supabase-js";

const ARIS_EMAIL = "aris.vance@metrica.io";
const ARIS_WORKSPACE_ID = "11111111-1111-4111-8111-111111111111";

function loadEnvLocal() {
  try {
    const content = readFileSync(resolve(process.cwd(), ".env.local"), "utf-8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore if .env.local does not exist
  }
}

async function main() {
  loadEnvLocal();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const password = process.env.ARIS_INITIAL_PASSWORD;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  if (!password || password.length < 10) {
    throw new Error(
      "ARIS_INITIAL_PASSWORD env var is required and must be at least 10 characters."
    );
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Check if Aris Vance already exists
  const { data: listData, error: listError } = await admin.auth.admin.listUsers();
  if (listError) throw listError;

  let userId: string;
  const existing = listData.users.find(
    (u) => u.email?.toLowerCase() === ARIS_EMAIL.toLowerCase()
  );

  if (existing) {
    const { data: updated, error: updateErr } = await admin.auth.admin.updateUserById(
      existing.id,
      {
        password,
        email_confirm: true,
        user_metadata: {
          full_name: "Aris Vance",
        },
        app_metadata: {
          skip_default_workspace: "true",
        },
      }
    );
    if (updateErr) throw updateErr;
    userId = updated.user.id;
    console.log(`Updated existing auth user for ${ARIS_EMAIL} (${userId})`);
  } else {
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email: ARIS_EMAIL,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: "Aris Vance",
        skip_default_workspace: "true",
      },
    });
    if (createErr) throw createErr;
    userId = created.user.id;
    console.log(`Created auth user for ${ARIS_EMAIL} (${userId})`);
  }

  // Ensure profile metadata and onboarding_completed = true
  const { error: profileErr } = await admin.from("profiles").upsert(
    {
      id: userId,
      email: ARIS_EMAIL,
      full_name: "Aris Vance",
      role_title: "Lead Investor & General Partner",
      avatar_seed: "aris-vance-metrica-gp",
      avatar_initials: "AV",
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  if (profileErr) throw profileErr;

  // Ensure Aris owns Metrica Syndicate Fund IV
  const { error: wsErr } = await admin
    .from("workspaces")
    .update({ created_by: userId, updated_at: new Date().toISOString() })
    .eq("id", ARIS_WORKSPACE_ID);
  if (wsErr) throw wsErr;

  const { error: memberErr } = await admin.from("workspace_members").upsert(
    {
      workspace_id: ARIS_WORKSPACE_ID,
      user_id: userId,
      role: "owner",
    },
    { onConflict: "workspace_id,user_id" }
  );
  if (memberErr) throw memberErr;

  // Verify company count attached to Aris's workspace
  const { count, error: countErr } = await admin
    .from("companies")
    .select("*", { count: "exact", head: true })
    .eq("workspace_id", ARIS_WORKSPACE_ID);
  if (countErr) throw countErr;

  console.log(
    `Aris Vance provisioned successfully: owner of Metrica Syndicate Fund IV (${count ?? 0} companies).`
  );
}

main().catch((err) => {
  console.error("Failed to provision Aris Vance:", err instanceof Error ? err.message : err);
  process.exit(1);
});
