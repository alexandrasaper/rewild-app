import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// These come from a `.env` file (see .env.example + SETUP.md). Until they're
// set, the app runs on the local fallback adapter and nothing breaks.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anon);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anon as string)
  : null;
