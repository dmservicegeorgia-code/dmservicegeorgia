import defaults from '@/mock/seed/settings.json';
import type { SiteSettings } from '@/types';
import { useQuery } from './useQuery';

const DEFAULT_SETTINGS = defaults as SiteSettings;

/**
 * Company settings (contacts, homepage content). Renders immediately with
 * bundled defaults so the header/hero never wait on the network, then swaps
 * to the stored values.
 */
export function useSettings(): SiteSettings {
  const { data } = useQuery<SiteSettings>('settings', (api) => api.settings.get());
  return data ?? DEFAULT_SETTINGS;
}
