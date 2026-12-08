import { CACHE_TTL_MS } from '@/config';

interface Entry {
  data?: unknown;
  promise?: Promise<unknown>;
  expires: number;
  /** Came with the page HTML (build time): shown at once, refreshed in the background. */
  seeded?: boolean;
}

const store = new Map<string, Entry>();
const listeners = new Set<() => void>();
const MAX_ENTRIES = 200;

/**
 * Tiny request cache: de-duplicates in-flight requests and keeps results for
 * CACHE_TTL_MS. Prevents repeated API calls (and Supabase egress) when users
 * navigate back and forth between pages.
 */
export function cachedFetch<T>(key: string, fn: () => Promise<T>, ttl = CACHE_TTL_MS): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);
  if (hit) {
    if (hit.promise) return hit.promise as Promise<T>;
    if (hit.expires > now) return Promise.resolve(hit.data as T);
  }
  const promise = fn().then(
    (data) => {
      store.set(key, { data, expires: Date.now() + ttl });
      if (store.size > MAX_ENTRIES) store.delete(store.keys().next().value as string);
      return data;
    },
    (err: unknown) => {
      if (hit?.data !== undefined) store.set(key, { data: hit.data, expires: 0 });
      else store.delete(key);
      throw err;
    },
  );
  store.set(key, { data: hit?.data, promise, expires: 0, seeded: hit?.seeded });
  return promise;
}

/**
 * Data embedded in the pre-rendered HTML (see scripts/prerender.mjs). The first
 * screen renders from it without waiting for the API (fast LCP on mobile); the
 * live data is still fetched right away and replaces it.
 */
export function seed(entries: Record<string, unknown>): void {
  for (const [key, data] of Object.entries(entries)) if (!store.has(key)) store.set(key, { data, expires: 0, seeded: true });
}

export function isSeeded(key: string): boolean {
  return !!store.get(key)?.seeded;
}

export function peek<T>(key: string): T | undefined {
  return store.get(key)?.data as T | undefined;
}

export function isFresh(key: string): boolean {
  const e = store.get(key);
  return !!e && !e.promise && e.expires > Date.now();
}

/** Invalidate all keys starting with any of the given prefixes (or everything). */
export function invalidate(...prefixes: string[]): void {
  for (const key of [...store.keys()]) {
    if (!prefixes.length || prefixes.some((p) => key.startsWith(p))) {
      const e = store.get(key);
      if (e) store.set(key, { data: e.data, expires: 0 });
    }
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
