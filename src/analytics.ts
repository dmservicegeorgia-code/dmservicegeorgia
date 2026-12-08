/**
 * Google Analytics 4: active only when VITE_GA_ID (e.g. G-XXXXXXXXXX) is set.
 *
 * - The gtag script is loaded after the page has finished loading, while the
 *   browser is idle, so it does not slow down the first paint (Core Web Vitals).
 * - Page views are sent on every route change (SPA), never for /admin.
 * - Events: view_item (product page), whatsapp_click, phone_call. Mark the last
 *   two as "key events" in GA to count enquiries.
 */
import type { Product } from '@/types';

const GA_ID = (import.meta.env.VITE_GA_ID ?? '').trim();
type Gtag = (...args: unknown[]) => void;
const w = window as unknown as { dataLayer?: unknown[]; gtag?: Gtag };

const enabled = () => !!GA_ID && !location.pathname.startsWith('/admin');
const gtag: Gtag = (...args) => {
  if (enabled()) w.gtag?.(...args);
};

function loadScript() {
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
}

/** Called once at startup. Events before the script loads are queued in dataLayer. */
export function initAnalytics() {
  if (!GA_ID) return;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // gtag.js expects the arguments object itself.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag('js', new Date());
  w.gtag('config', GA_ID, { send_page_view: false });

  const idle = (cb: () => void) =>
    'requestIdleCallback' in window ? (window as Window & typeof globalThis).requestIdleCallback(cb, { timeout: 4000 }) : setTimeout(cb, 2000);
  if (document.readyState === 'complete') idle(loadScript);
  else window.addEventListener('load', () => idle(loadScript), { once: true });

  // WhatsApp and phone clicks anywhere on the site (header, footer, product, contact…).
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      const page = location.pathname;
      if (href.startsWith('tel:')) gtag('event', 'phone_call', { phone_number: href.slice(4), page_path: page });
      else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) gtag('event', 'whatsapp_click', { page_path: page });
    },
    { capture: true },
  );
}

export const track = {
  pageView(lang: string) {
    gtag('event', 'page_view', {
      page_location: location.href.split('#')[0],
      page_path: location.pathname,
      page_title: document.title,
      language: lang,
    });
  },
  viewItem(p: Product, name: string, category: string | undefined, lang: string) {
    gtag('event', 'view_item', {
      currency: 'GEL',
      ...(p.price !== null ? { value: p.price } : {}),
      language: lang,
      items: [
        {
          item_id: p.slug,
          item_name: `${name} ${p.model}`,
          item_brand: p.brand,
          ...(category ? { item_category: category } : {}),
          ...(p.price !== null ? { price: p.price } : {}),
        },
      ],
    });
  },
};
