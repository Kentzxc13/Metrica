/**
 * @deprecated Do not use for user-facing routes.
 * - Use `@/lib/supabase/server` (`createSupabaseServerClient`) with `requireWorkspaceContext()` for user-scoped RLS queries.
 * - Use `@/lib/supabase/admin` (`supabaseAdmin`) strictly for webhook/admin contexts.
 */
export { createSupabaseServerClient } from "@/lib/supabase/server";
