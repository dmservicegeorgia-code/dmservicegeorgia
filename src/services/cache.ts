import { CACHE_TTL_MS } from '@/config';

interface Entry {
  data?: unknown;
  promise?: Promise<unknown>;
  expires: number;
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
  store.set(key, { data: hit?.data, promise, expires: 0 });
  return promise;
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
