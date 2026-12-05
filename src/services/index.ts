import { DATA_SOURCE } from '@/config';
import type { DataService } from './types';

let instance: Promise<DataService> | null = null;

/**
 * Lazily resolves the active data implementation. The mock layer (and its seed
 * JSON) is code-split, so it never inflates the initial bundle; swapping to
 * Supabase is a matter of setting VITE_DATA_SOURCE=supabase.
 */
export function getApi(): Promise<DataService> {
  instance ??=
    DATA_SOURCE === 'supabase'
      ? import('./supabase').then((m) => m.createSupabaseService())
      : import('./mock').then((m) => m.createMockService());
  return instance;
}

export { cachedFetch, invalidate } from './cache';
export type * from './types';
