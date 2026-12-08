import { useCallback, useEffect, useRef, useState } from 'react';
import { cachedFetch, isFresh, isSeeded, peek, subscribe } from '@/services/cache';
import { getApi, type DataService } from '@/services';
import { errorMessage } from '@/utils';

export interface QueryState<T> {
  data: T | undefined;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Cached data hook. `key` identifies the request (null = skip). Previous data
 * is kept while a new key loads so pagination/filtering never flashes empty.
 */
export function useQuery<T>(key: string | null, fetcher: (api: DataService) => Promise<T>): QueryState<T> {
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const [data, setData] = useState<T | undefined>(() => (key ? peek<T>(key) : undefined));
  const [loading, setLoading] = useState<boolean>(() => !!key && !isFresh(key) && !isSeeded(key));
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => subscribe(() => setTick((t) => t + 1)), []);

  useEffect(() => {
    if (!key) {
      setLoading(false);
      return;
    }
    let alive = true;
    const cached = peek<T>(key);
    if (cached !== undefined) setData(cached);
    if (isFresh(key)) {
      setLoading(false);
      setError(null);
      return;
    }
    // Seeded data is already on screen: refresh it quietly (no dimming / skeletons),
    // and if that refresh fails, keep showing it instead of an error.
    const quiet = isSeeded(key);
    setLoading(!quiet);
    cachedFetch(key, () => getApi().then((api) => fetcherRef.current(api)))
      .then((d) => {
        if (!alive) return;
        setData(d);
        setError(null);
      })
      .catch((e: unknown) => alive && !quiet && setError(errorMessage(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [key, tick]);

  const refetch = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, refetch };
}
