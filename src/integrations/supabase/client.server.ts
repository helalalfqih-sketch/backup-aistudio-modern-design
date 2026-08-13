import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

export type SupabaseAdminClient = SupabaseClient<Database>;

let adminClientInstance: SupabaseClient<Database> | null = null;

export function getSupabaseAdmin(): SupabaseClient<Database> {
  if (adminClientInstance) {
    return adminClientInstance;
  }

  const procEnv = typeof process !== "undefined" ? process.env || {} : {};

  const url =
    procEnv.SUPABASE_URL ||
    procEnv.VITE_SUPABASE_URL ||
    "https://wtudcippyxbaobqzbmok.supabase.co";

  const serviceKey =
    procEnv.SUPABASE_SERVICE_ROLE_KEY ||
    procEnv.SUPABASE_SERVICE_KEY ||
    procEnv.SUPABASE_KEY ||
    procEnv.VITE_SUPABASE_PUBLISHABLE_KEY ||
    procEnv.VITE_SUPABASE_KEY ||
    "sb_publishable_xAxjCnoAAUs5x1d7Njbsbw_HHpypzrz";

  adminClientInstance = createClient<Database>(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return adminClientInstance;
}

export const supabaseAdmin = new Proxy({} as SupabaseClient<Database>, {
  get(_, prop, receiver) {
    const client = getSupabaseAdmin();
    return Reflect.get(client, prop, receiver);
  },
});
