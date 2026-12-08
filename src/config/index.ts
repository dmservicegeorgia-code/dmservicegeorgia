import type { Availability, ProductSort } from '@/types';

export const SITE_URL = (import.meta.env.VITE_SITE_URL ?? 'https://dmservicegeorgia.ge').replace(/\/$/, '');
export const DATA_SOURCE = import.meta.env.VITE_DATA_SOURCE ?? 'mock';
/** Public project URL + anon key (safe in the browser; RLS enforces access). Never the service key. */
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? '').replace(/\/$/, '');
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';
export const STORAGE_BUCKET = 'products';

export const PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 15;

/** Client-side cache lifetime for read queries. */
export const CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Image budget. Every upload is re-encoded in the browser until it fits, so a
 * 12 MB phone photo ends up ≤200 KB. Supabase enforces the same cap server-side
 * (bucket file_size_limit), so nothing larger can ever be stored.
 */
export const IMAGE_LIMITS = {
  maxFiles: 6,
  /** Input files above this are rejected before decoding (protects the browser). */
  maxInputBytes: 50 * 1024 * 1024,
  fullMax: 1280,
  fullMaxBytes: 200 * 1024,
  thumbMax: 400,
  thumbMaxBytes: 30 * 1024,
  /** Logo / category images. */
  assetMax: 800,
  assetMaxBytes: 100 * 1024,
};

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  in_stock: 'მარაგშია',
  on_order: 'შეკვეთით',
  out_of_stock: 'ამოიწურა',
};

export const SORT_LABELS: Record<ProductSort, string> = {
  newest: 'ახალი დამატებული',
  oldest: 'ძველი დამატებული',
  name_asc: 'სახელი (ა–ჰ)',
  price_asc: 'ფასი: ზრდადი',
  price_desc: 'ფასი: კლებადი',
};

export const ROUTES = {
  home: '/',
  /** The catalog is the homepage. */
  products: '/',
  product: (slug: string) => `/products/${slug}`,
  category: (slug: string) => `/category/${slug}`,
  service: '/service',
  contact: '/contact',
  admin: '/admin',
} as const;
