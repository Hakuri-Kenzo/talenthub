import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** False in demo mode, when everything is stored in the visitor's browser. */
export const hasBackend = Boolean(url && key);

let client: Promise<SupabaseClient> | null = null;

/** Loaded on demand so demo-mode visitors never download the Supabase client. */
export function getSupabase(): Promise<SupabaseClient> {
  if (!url || !key) return Promise.reject(new Error("Supabase is not configured."));
  client ??= import("@supabase/supabase-js").then(({ createClient }) => createClient(url, key));
  return client;
}
