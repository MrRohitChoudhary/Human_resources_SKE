import { createClient, type SupabaseClient } from "@supabase/supabase-js";

declare global {
  // eslint-disable-next-line no-var
  var __SK_SUPABASE__: { url: string; key: string } | undefined;
}

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;
  const cfg = globalThis.__SK_SUPABASE__;
  if (!cfg?.url || !cfg?.key) {
    throw new Error(
      "Supabase is not configured. Set SK_SUPABASE_URL and SK_SUPABASE_PUBLISHABLE_KEY.",
    );
  }
  client = createClient(cfg.url, cfg.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
  return client;
}
