import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_URL } from '@/config';
import { absoluteUrl } from '@/utils';
import { BRAND, fullTitle } from '@/seo/shared';

export interface SeoOptions {
  title: string;
  description?: string;
  image?: string;
  type?: 'website' | 'product';
  noindex?: boolean;
  jsonLd?: object | object[];
  /** Override canonical path (defaults to current pathname, no query string). */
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

function setLink(rel: string, href: string, hreflang?: string) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(sel);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

/** Per-page title, meta description, Open Graph, canonical and JSON-LD. */
export function useSeo(o: SeoOptions): void {
  const { pathname } = useLocation();
  const json = o.jsonLd ? JSON.stringify(o.jsonLd) : '';
  useEffect(() => {
    const title = fullTitle(o.title);
    document.title = title;
    const url = `${SITE_URL}${o.canonicalPath ?? pathname}`;
    setMeta('name', 'description', o.description);
    setMeta('name', 'robots', o.noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', o.description);
    setMeta('property', 'og:type', o.type ?? 'website');
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:site_name', BRAND);
    setMeta('property', 'og:locale', 'ka_GE');
    setMeta('property', 'og:image', o.image ? absoluteUrl(o.image) : absoluteUrl('/og-image.png'));
    setMeta('name', 'twitter:card', 'summary_large_image');
    setLink('canonical', url);
    // The site has one real language (Georgian); EN/RU are a visitor-side
    // translation and are never indexed, so the only alternate is the page itself.
    setLink('alternate', url, 'ka');
    setLink('alternate', url, 'x-default');

    document.head.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove());
    if (json) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.dataset.seoJsonld = '';
      s.textContent = json;
      document.head.appendChild(s);
    }
  }, [o.title, o.description, o.image, o.type, o.noindex, o.canonicalPath, pathname, json]);
}
