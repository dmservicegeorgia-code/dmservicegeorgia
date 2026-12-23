import type { Category, Product, ProductSpec } from '@/types';

export type Lang = 'ka' | 'ru' | 'en';

export const LANGS: Lang[];
export const DEFAULT_LANG: Lang;
export const OG_LOCALE: Record<Lang, string>;
export const LANG_NAME: Record<Lang, string>;
export const LANG_LABEL: Record<Lang, string>;
export const UI: Record<Lang, Record<string, string>>;
export const CATEGORY_I18N: Record<string, Partial<Record<Lang, { name: string; description: string; noun: string }>>>;
export const TEXT_I18N: Record<string, Partial<Record<Lang, string>>>;

export function langPath(lang: Lang, path: string): string;
export function splitLang(pathname: string): { lang: Lang; path: string };
export function t(lang: Lang, key: string, vars?: Record<string, string | number>): string;
export function categoryText(c: Pick<Category, 'slug' | 'name'> & { description?: string }, lang: Lang): { name: string; description: string };
export function tx(text: string | undefined, lang: Lang): string;
export function hasGeorgian(s: unknown): boolean;
export function realValue(v: unknown): string;
export function nameWithModel(name: string, p: { model?: string | null }): string;
export function productName(p: Pick<Product, 'name' | 'brand' | 'model'>, lang: Lang, categorySlug?: string): string;
export function productSpecs<T extends Pick<ProductSpec, 'name' | 'value' | 'unit'>>(specs: T[], lang: Lang): T[];
export function productDescription(
  p: Pick<Product, 'name' | 'brand' | 'model' | 'price' | 'availability' | 'description'>,
  lang: Lang,
  categorySlug?: string,
): string;
export function formatGel(n: number): string;
export function searchTerm(q: string, lang: Lang): string;
