import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_URL } from '@/config';
import { absoluteUrl } from '@/utils';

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

const BRAND = 'DM Service Georgia';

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

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

/** Per-page title, meta description, Open Graph, canonical and JSON-LD. */
export function useSeo(o: SeoOptions): void {
  const { pathname } = useLocation();
  const json = o.jsonLd ? JSON.stringify(o.jsonLd) : '';
  useEffect(() => {
    const title = o.title.includes(BRAND) ? o.title : `${o.title} | ${BRAND}`;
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
