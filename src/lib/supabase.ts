import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

declare global {
  // eslint-disable-next-line no-var
  var __SK_SUPABASE__: { url: string; key: string } | undefined;
}

let client: SupabaseClient<Database> | null = null;

export function getSupabase(): SupabaseClient<Database> {
  if (client) return client;
  const cfg = globalThis.__SK_SUPABASE__;
  if (!cfg?.url || !cfg?.key) {
    throw new Error(
      "Supabase is not configured. Set SK_SUPABASE_URL and SK_SUPABASE_PUBLISHABLE_KEY.",
    );
  }
  client = createClient<Database>(cfg.url, cfg.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
  return client;
}
