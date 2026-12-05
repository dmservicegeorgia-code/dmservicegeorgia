/**
 * Supabase implementation — FUTURE PHASE (not connected yet).
 *
 * Plan (see supabase/schema.sql):
 *  - Install `@supabase/supabase-js`, create the client with VITE_SUPABASE_URL
 *    and VITE_SUPABASE_ANON_KEY (public anon key only — never the service key).
 *  - products.list  → select('id,slug,name,model,brand,category_id,images->0,availability,price,featured,published,created_at', { count: 'estimated' })
 *                     .eq('published', true).ilike / textSearch on `search_vector`
 *                     .order(...).range(from, to)   // server-side pagination
 *  - products.getBySlug → select('*').eq('slug', slug).single()
 *  - storage.uploadProductImage → upload full + thumb WebP to bucket `products`
 *                     with cacheControl: '31536000' (immutable, content-hashed names)
 *  - Admin writes are protected by RLS policies tied to an `admins` table and
 *    Supabase Auth; the anon role is read-only on published rows.
 *  - No realtime subscriptions: the client cache (services/cache.ts) + explicit
 *    invalidation after admin writes keeps request count and egress minimal.
 */
import type { DataService } from '../types';

export function createSupabaseService(): DataService {
  throw new Error('Supabase ჯერ არ არის დაკავშირებული. გამოიყენეთ VITE_DATA_SOURCE=mock');
}
