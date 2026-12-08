import type { Category, Product, ProductSummary, SiteSettings } from '@/types';
import type { Lang } from '@/i18n/dict.js';

export interface PageMeta {
  title: string;
  description: string;
}

export const BRAND: string;
export const BUSINESS: { city: string; region: string; country: string; openingHours: string[]; areaServed: string };
export const HOME_META: Record<Lang, PageMeta>;
export const CATEGORY_META: Record<string, Record<Lang, PageMeta>>;

export function fullTitle(title: string): string;
export function truncate(text: string, max: number): string;
export function homeMeta(lang?: Lang): PageMeta;
export function categoryMeta(c: Pick<Category, 'slug' | 'name' | 'description'>, lang?: Lang): PageMeta;
export function productMeta(
  p: Pick<Product, 'name' | 'model' | 'brand' | 'price' | 'availability' | 'description'>,
  lang?: Lang,
  categorySlug?: string,
): PageMeta;
export function serviceMeta(s: SiteSettings, lang?: Lang): PageMeta;
export function contactMeta(s: SiteSettings, lang?: Lang): PageMeta;

export function storeId(base: string): string;
export function storeLd(s: SiteSettings, base: string, lang?: Lang): object;
export function websiteLd(s: SiteSettings, base: string, lang?: Lang): object;
export function breadcrumbLd(items: { name: string; path: string }[], base: string): object;
export function collectionLd(
  c: Pick<Category, 'slug' | 'name'>,
  meta: PageMeta,
  products: Pick<ProductSummary, 'slug' | 'name' | 'model' | 'brand'>[],
  base: string,
  productPath: (slug: string) => string,
  lang?: Lang,
): object;
export function productLd(p: Product, categoryName: string | undefined, base: string, url: string, lang?: Lang, categorySlug?: string): object;
