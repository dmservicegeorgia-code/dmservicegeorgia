import { useEffect } from 'react';
import { SITE_URL } from '@/config';
import { absoluteUrl } from '@/utils';
import { BRAND, fullTitle } from '@/seo/shared';
import { langPath, LANGS, OG_LOCALE, useI18n } from '@/i18n';

export interface SeoOptions {
  title: string;
  description?: string;
  image?: string;
  type?: 'website' | 'product';
  noindex?: boolean;
  jsonLd?: object | object[];
  /** Canonical path WITHOUT the language prefix (defaults to the current page, no query string). */
  canonicalPath?: string;
}

function setMeta(attr: 'name' | 'property', key: string, content: string | undefined) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel: string, href: string | undefined, hreflang?: string) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(sel);
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

const url = (path: string) => `${SITE_URL}${path}`;

/**
 * Per-page title, meta description, Open Graph / Twitter, canonical, hreflang
 * (ka / ru / en + x-default → Georgian) and JSON-LD, in the URL's language.
 */
export function useSeo(o: SeoOptions): void {
  const { lang, path } = useI18n();
  const json = o.jsonLd ? JSON.stringify(o.jsonLd) : '';
  useEffect(() => {
    const title = fullTitle(o.title);
    const base = o.canonicalPath ?? path;
    const canonical = url(langPath(lang, base));
    const image = o.image ? absoluteUrl(o.image) : absoluteUrl('/og-image.png');
    document.title = title;
    document.documentElement.lang = lang;
    setMeta('name', 'description', o.description);
    setMeta('name', 'robots', o.noindex ? 'noindex, follow' : 'index, follow');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', o.description);
    setMeta('property', 'og:type', o.type ?? 'website');
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:site_name', BRAND);
    setMeta('property', 'og:locale', OG_LOCALE[lang]);
    setMeta('property', 'og:image', image);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', o.description);
    setMeta('name', 'twitter:image', image);
    setLink('canonical', canonical);
    // Every public page exists in all three languages; noindex pages get no alternates.
    for (const l of LANGS) setLink('alternate', o.noindex ? undefined : url(langPath(l, base)), l);
    setLink('alternate', o.noindex ? undefined : url(langPath('ka', base)), 'x-default');

    document.head.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove());
    if (json) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.dataset.seoJsonld = '';
      s.textContent = json;
      document.head.appendChild(s);
    }
  }, [o.title, o.description, o.image, o.type, o.noindex, o.canonicalPath, path, lang, json]);
}
