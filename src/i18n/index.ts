import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { langPath, splitLang, t, type Lang } from './dict.js';

export * from './dict.js';

export interface I18n {
  lang: Lang;
  /** Interface text in the current language. */
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** A site path ('/contact') in the current language ('/ru/contact'). */
  to: (path: string) => string;
  /** The current page's path without the language prefix. */
  path: string;
}

/** Current language, from the URL prefix (/ru, /en; none = Georgian). The admin is always Georgian. */
export function useI18n(): I18n {
  const { pathname } = useLocation();
  const { lang, path } = splitLang(pathname);
  return useMemo(
    () => ({ lang, path, t: (key, vars) => t(lang, key, vars), to: (p) => langPath(lang, p) }),
    [lang, path],
  );
}
