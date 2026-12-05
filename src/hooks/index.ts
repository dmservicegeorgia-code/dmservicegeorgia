import { useEffect, useState } from 'react';
import type { CategoryWithCount } from '@/types';
import { useQuery } from './useQuery';

export { useQuery } from './useQuery';
export { useSeo } from './useSeo';
export { useSettings } from './useSettings';

export function useDebounce<T>(value: T, delay = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export function useCategories() {
  return useQuery<CategoryWithCount[]>('categories', (api) => api.categories.list());
}
