import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/config';

/**
 * Minimal read-only PostgREST call with the public anon key. Used by the public
 * site (catalog, product page, settings) — a few hundred bytes instead of the
 * supabase-js bundle. RLS only exposes published rows to this key.
 */
export async function restGet<T>(path: string, opts: { count?: boolean } = {}): Promise<{ data: T; total: number | null }> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      ...(opts.count ? { Prefer: 'count=exact' } : {}),
    },
  });
  if (!res.ok) throw new Error(`მონაცემები ვერ ჩაიტვირთა (${res.status})`);
  const range = res.headers.get('content-range'); // e.g. "0-11/55"
  const total = range?.includes('/') ? Number(range.split('/')[1]) : null;
  return { data: (await res.json()) as T, total: Number.isFinite(total) ? total : null };
}

/** Escapes a user search term for a PostgREST `ilike` filter value. */
export function ilikeTerm(term: string): string {
  const clean = term.replace(/[%*,()"\\]/g, ' ').trim().replace(/\s+/g, ' ');
  return encodeURIComponent(`*${clean.toLocaleLowerCase('ka')}*`);
}
