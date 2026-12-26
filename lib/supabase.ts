import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

let client: SupabaseClient | null = null;

/** Browser client for admin and dashboard. Created lazily so builds don't need env vars. */
export function supabase(): SupabaseClient {
  if (!url || !key) throw new Error('Missing Supabase environment variables (see .env.example).');
  return (client ??= createClient(url, key));
}
