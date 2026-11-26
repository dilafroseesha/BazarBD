import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

export function isSupabaseConfigured(): boolean {
  return Boolean(url && anonKey && serviceKey);
}

let browserClient: SupabaseClient | null = null;

/** Anonymous client for read-only, RLS-protected access. */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  if (!browserClient) {
    browserClient = createClient(url, anonKey, {
      auth: { persistSession: false },
    });
  }
  return browserClient;
}

let adminClient: SupabaseClient | null = null;

/**
 * Server-only client. Uses the service role key, so every export of this
 * module must stay on the server (data adapters and server actions only).
 */
export function getSupabaseAdminClient(): SupabaseClient {
  if (!url || !serviceKey) {
    throw new Error("Supabase service credentials are not configured.");
  }
  if (!adminClient) {
    adminClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { "X-Client-Info": "bazarbd-server" } },
    });
  }
  return adminClient;
}
