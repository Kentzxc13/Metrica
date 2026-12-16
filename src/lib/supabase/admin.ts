import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Service-role admin client (bypasses RLS).
 * STRICT USAGE POLICY:
 * - Allowed ONLY in /api/webhooks/stripe (after cryptographic HMAC verification)
 *   and one-off server provisioning scripts.
 * - NEVER import in user-facing API routes, Server Components, or client code.
 */
export const supabaseAdmin: SupabaseClient | null =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null;
