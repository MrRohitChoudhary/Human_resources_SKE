import { createServerFn } from "@tanstack/react-start";

/**
 * Public Supabase connection info (project URL + publishable key).
 * Safe to expose to the browser: the publishable key only works within RLS.
 */
export const getSupabaseConfig = createServerFn({ method: "GET" }).handler(async () => {
  return {
    url: process.env["SK_SUPABASE_URL"] ?? "",
    key: process.env["SK_SUPABASE_PUBLISHABLE_KEY"] ?? "",
  };
});
