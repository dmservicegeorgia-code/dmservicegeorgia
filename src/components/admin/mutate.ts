import { getApi, invalidate, type DataService } from '@/services';

/**
 * Runs an admin write and invalidates every cached read it could affect, so
 * both the admin lists and the public pages refresh without manual reloads.
 */
export async function mutate<T>(fn: (api: DataService) => Promise<T>, scopes: ('products' | 'categories' | 'settings')[]): Promise<T> {
  const api = await getApi();
  const result = await fn(api);
  const prefixes = new Set<string>(['admin:']);
  if (scopes.includes('products')) ['products', 'product:', 'home:', 'related:', 'search:', 'categories'].forEach((p) => prefixes.add(p));
  if (scopes.includes('categories')) ['categories', 'products'].forEach((p) => prefixes.add(p));
  if (scopes.includes('settings')) prefixes.add('settings');
  invalidate(...prefixes);
  return result;
}
