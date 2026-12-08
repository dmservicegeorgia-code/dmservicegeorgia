/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
  /** Google Analytics 4 measurement ID (G-…). Optional. */
  readonly VITE_GA_ID?: string;
  /** Google Search Console HTML-tag verification code. Optional (used by the prerender script). */
  readonly VITE_GSC_VERIFICATION?: string;
  readonly VITE_DATA_SOURCE?: 'mock' | 'supabase';
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv; }
