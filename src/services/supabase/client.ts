import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/config';

let client: Promise<SupabaseClient> | null = null;

/**
 * Full supabase-js client (auth, writes, storage). Loaded lazily, so public
 * visitors — who only read through the tiny REST helper — never download it.
 */
export function getClient(): Promise<SupabaseClient> {
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      // No realtime subscriptions are used anywhere.
    }),
  );
  return client;
}
