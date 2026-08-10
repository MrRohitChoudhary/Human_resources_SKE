import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

function shimmedFetch(key: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(init?.headers);
    // Opaque sb_ keys are not JWTs; PostgREST rejects them as bearer tokens.
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  };
}

/** Service-role client. Bypasses RLS — only use after verifying the caller. */
export function makeAdminClient(): SupabaseClient<Database> {
  const url = process.env["SK_SUPABASE_URL"]!;
  const key = process.env["SK_SUPABASE_SERVICE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: shimmedFetch(key) },
  });
}

/** Publishable client used only to validate a caller's access token. */
export function makeAuthClient(): SupabaseClient<Database> {
  const url = process.env["SK_SUPABASE_URL"]!;
  const key = process.env["SK_SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Validates the bearer token and asserts the caller is the owner. */
export async function requireOwner(accessToken: string): Promise<string> {
  if (!accessToken) throw new Error("Not signed in");
  const auth = makeAuthClient();
  const { data, error } = await auth.auth.getUser(accessToken);
  if (error || !data.user) throw new Error("Not signed in");

  const admin = makeAdminClient();
  const { data: roleRow } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", data.user.id)
    .eq("role", "owner")
    .maybeSingle();

  if (!roleRow) throw new Error("Owner access required");
  return data.user.id;
}
