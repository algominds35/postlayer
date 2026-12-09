import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/env";

/** Service-role client for privileged server operations (API key hashing, etc.). */
export function createAdminClient() {
  const { url, serviceRoleKey, hasServiceRole } = getSupabaseEnv();
  if (!hasServiceRole) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for admin operations.",
    );
  }
  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
