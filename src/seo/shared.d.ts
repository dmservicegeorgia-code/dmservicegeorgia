import type { Category, Product, ProductSummary, SiteSettings } from '@/types';

export interface PageMeta {
  title: string;
  description: string;
}

export const BRAND: string;
export const BUSINESS: { city: string; region: string; country: string; openingHours: string[]; areaServed: string };
export const HOME_META: PageMeta;
export const CATEGORY_META: Record<string, PageMeta>;

export function fullTitle(title: string): string;
export function truncate(text: string, max: number): string;
export function homeMeta(): PageMeta;
export function categoryMeta(c: Pick<Category, 'slug' | 'name' | 'description'>): PageMeta;
export function productMeta(p: Pick<Product, 'name' | 'model' | 'brand' | 'price' | 'availability' | 'description'>): PageMeta;
export function serviceMeta(s: SiteSettings): PageMeta;
export function contactMeta(s: SiteSettings): PageMeta;

export function storeId(base: string): string;
export function storeLd(s: SiteSettings, base: string): object;
export function websiteLd(s: SiteSettings, base: string): object;
export function breadcrumbLd(items: { name: string; path: string }[], base: string): object;
export function collectionLd(
  c: Pick<Category, 'slug' | 'name'>,
  meta: PageMeta,
  products: Pick<ProductSummary, 'slug' | 'name' | 'model'>[],
  base: string,
  productPath: (slug: string) => string,
): object;
export function productLd(p: Product, categoryName: string | undefined, base: string, url: string): object;
