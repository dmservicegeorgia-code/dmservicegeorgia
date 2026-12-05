import type { Availability, ProductSort } from '@/types';

export const SITE_URL = (import.meta.env.VITE_SITE_URL ?? 'https://dmservice.ge').replace(/\/$/, '');
export const DATA_SOURCE = import.meta.env.VITE_DATA_SOURCE ?? 'mock';

export const PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 15;

/** Client-side cache lifetime for read queries. */
export const CACHE_TTL_MS = 5 * 60 * 1000;

export const IMAGE_LIMITS = {
  maxFiles: 8,
  maxInputBytes: 15 * 1024 * 1024,
  fullMax: 1600,
  thumbMax: 480,
  quality: 0.8,
  thumbQuality: 0.72,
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
