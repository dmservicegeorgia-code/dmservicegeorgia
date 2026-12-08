// Post-build pre-rendering for SEO (no headless browser, no extra deps).
//
// For every public route, in Georgian (/), Russian (/ru) and English (/en), it
// writes dist/<route>.html containing:
//   - a unique <title>, meta description, canonical, Open Graph and JSON-LD
//   - the page's real text content (h1, breadcrumbs, description, spec table,
//     product links) as semantic HTML inside #prerender
// plus dist/sitemap.xml and dist/robots.txt.
//
// Browsers that run JS hide #prerender (via the `js` class set inline in
// index.html) and React renders the interactive page, so there is no layout
// shift; crawlers that don't execute JS still get full, equivalent content.
//
// Data source: with VITE_DATA_SOURCE=supabase (+ VITE_SUPABASE_URL and
// VITE_SUPABASE_ANON_KEY) it reads published rows over the REST API with the
// anon key (RLS read-only); otherwise it uses the mock seed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BRAND,
  fullTitle,
  breadcrumbLd,
  categoryMeta,
  collectionLd,
  contactMeta,
  homeMeta,
  productLd,
  productMeta,
  serviceMeta,
  storeLd,
  websiteLd,
} from '../src/seo/shared.js';
import { categoryText, langPath, LANGS, OG_LOCALE, productDescription, productName, productSpecs, t, tx } from '../src/i18n/dict.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

/* ------------------------------ data ------------------------------ */
function loadEnvFiles() {
  const out = {};
  for (const f of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    try {
      for (const line of readFileSync(join(root, f), 'utf8').split('\n')) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
        if (m) out[m[1]] = m[2];
      }
    } catch {
      /* file not present */
    }
  }
  return out;
}
// Same env files Vite reads (real environment variables win, e.g. on Vercel).
const ENV = { ...loadEnvFiles(), ...process.env };
// Same fallback as vite.config.ts: the Vercel production address until a domain is set.
const SITE_URL = (
  ENV.VITE_SITE_URL || (ENV.VERCEL_PROJECT_PRODUCTION_URL ? `https://${ENV.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://dmservicegeorgia.ge')
).replace(/\/$/, '');

// A Vercel build without the Supabase variables would publish the demo data:
// stop the build instead, with a message saying what to add.
if (ENV.VERCEL && !(ENV.VITE_DATA_SOURCE === 'supabase' && ENV.VITE_SUPABASE_URL && ENV.VITE_SUPABASE_ANON_KEY)) {
  console.error(
    '\n✖ Vercel → Settings → Environment Variables: add VITE_DATA_SOURCE=supabase, VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then redeploy.\n',
  );
  process.exit(1);
}

async function loadData() {
  const env = ENV;
  const SUPABASE_URL = (env.VITE_SUPABASE_URL ?? env.SUPABASE_URL ?? '').replace(/\/$/, '');
  const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY ?? env.SUPABASE_ANON_KEY;
  if (env.VITE_DATA_SOURCE === 'supabase' && SUPABASE_URL && SUPABASE_ANON_KEY) {
    const get = async (path) => {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      });
      if (!r.ok) throw new Error(`Supabase ${path}: ${r.status} ${await r.text()}`);
      return r.json();
    };
    // The API returns at most 1000 rows per request: page through everything.
    const getAll = async (path) => {
      const out = [];
      for (let offset = 0; ; offset += 1000) {
        const rows = await get(`${path}&limit=1000&offset=${offset}`);
        out.push(...rows);
        if (rows.length < 1000) return out;
      }
    };
    const [products, categories, [settings]] = await Promise.all([
      getAll('products?select=id,slug,name,model,brand,categoryId:category_id,description,images,specs,availability,price,featured,published,createdAt:created_at,updatedAt:updated_at&published=is.true&order=created_at.desc,id.asc'),
      get('categories?select=id,slug,name,description,image,order:sort_order&order=sort_order.asc'),
      get('settings?select=data&id=eq.1').then((rows) => rows.map((r) => r.data)),
    ]);
    console.log(`prerender data: Supabase (${products.length} products)`);
    return { products, categories, settings };
  }
  const seed = (f) => JSON.parse(readFileSync(join(root, 'src/mock/seed', f), 'utf8'));
  return {
    products: seed('products.json').filter((p) => p.published),
    categories: seed('categories.json').sort((a, b) => a.order - b.order),
    settings: seed('settings.json'),
  };
}

/* ----------------------------- helpers ---------------------------- */
const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const abs = (u) => (!u ? `${SITE_URL}/og-image.png` : /^https?:/.test(u) ? u : `${SITE_URL}${u}`);
const jsonLd = (o) => `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

function breadcrumbs(items) {
  return {
    html: `<nav aria-label="breadcrumb"><ol>${items
      .map((i) => `<li><a href="${esc(i.path)}">${esc(i.name)}</a></li>`)
      .join('')}</ol></nav>`,
    ld: breadcrumbLd(items, SITE_URL),
  };
}

/* ------------------------------ pages ----------------------------- */
// Every public page is built once per language: Georgian at /, Russian at /ru,
// English at /en. `base` is the path without the language prefix (for hreflang).
// Same page size and "newest" order as the catalog (src/config PAGE_SIZE, sort=newest).
const PAGE_SIZE = 12;
const summary = (p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  model: p.model,
  brand: p.brand,
  categoryId: p.categoryId,
  image: p.images?.[0] ?? null,
  availability: p.availability,
  price: p.price,
  featured: !!p.featured,
  published: true,
  createdAt: p.createdAt,
});
const firstPage = (list) => ({
  items: list.slice(0, PAGE_SIZE).map(summary),
  total: list.length,
  page: 1,
  pageSize: PAGE_SIZE,
  totalPages: Math.max(1, Math.ceil(list.length / PAGE_SIZE)),
});

function buildPages({ products, categories, settings }) {
  const catById = new Map(categories.map((c) => [c.id, c]));
  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  // First-screen data for the app (keys = useQuery keys in the pages; see src/main.tsx).
  const countBy = new Map();
  for (const p of products) countBy.set(p.categoryId, (countBy.get(p.categoryId) ?? 0) + 1);
  const baseSeed = {
    settings,
    categories: categories.map((c) => ({ ...c, productCount: countBy.get(c.id) ?? 0 })),
  };
  const listKey = (categoryId) => `products:${JSON.stringify({ c: categoryId, q: '', sort: 'newest', page: 1 })}`;
  const phoneLinks = [settings.phone, settings.phone2]
    .filter((p) => p && p.trim())
    .map((p) => `<a href="tel:${esc(p.replace(/[^\d+]/g, ''))}">${esc(p.trim())}</a>`)
    .join(', ');
  const lastmodOf = (list) => list.reduce((m, p) => ((p.updatedAt ?? p.createdAt) > m ? (p.updatedAt ?? p.createdAt) : m), '').slice(0, 10) || undefined;
  const pages = [];

  for (const lang of LANGS) {
    const L = (path) => langPath(lang, path);
    const tt = (key) => t(lang, key);
    const store = storeLd(settings, SITE_URL, lang);
    const catOf = (p) => catById.get(p.categoryId);
    const nameOf = (p) => productName(p, lang, catOf(p)?.slug);
    const HOME = { name: tt('products'), path: L('/') };
    const productLinks = (list) =>
      `<ul>${list
        .map((p) => `<li><a href="${esc(L(`/products/${p.slug}`))}">${esc(nameOf(p))} ${esc(p.model)}</a> — ${esc(p.brand)}</li>`)
        .join('')}</ul>`;
    const page = (base, rest) => pages.push({ lang, base, path: L(base), ...rest });

    // Homepage = the full catalog: every category and every product link.
    page('/', {
      ...homeMeta(lang),
      ld: [store, websiteLd(settings, SITE_URL, lang)],
      lastmod: lastmodOf(products),
      lcp: newest[0]?.images[0]?.thumb,
      seed: { ...baseSeed, [listKey(undefined)]: firstPage(newest) },
      body: `<h1>${esc(tt('allProducts'))}</h1>
<nav aria-label="${esc(tt('categories'))}"><ul>${categories.map((c) => `<li><a href="${esc(L(`/category/${c.slug}`))}">${esc(categoryText(c, lang).name)}</a></li>`).join('')}</ul></nav>
${productLinks(newest)}`,
    });

    for (const c of categories) {
      const items = newest.filter((p) => p.categoryId === c.id);
      const meta = categoryMeta(c, lang);
      const ct = categoryText(c, lang);
      page(`/category/${c.slug}`, {
        ...meta,
        image: c.image,
        lastmod: lastmodOf(items),
        lcp: items[0]?.images[0]?.thumb,
        seed: { ...baseSeed, [listKey(c.id)]: firstPage(items) },
        bc: [HOME, { name: ct.name, path: L(`/category/${c.slug}`) }],
        ld: [collectionLd(c, meta, items, SITE_URL, (slug) => `/products/${slug}`, lang)],
        body: `<h1>${esc(ct.name)}</h1><p>${esc(ct.description)}</p>${productLinks(items)}`,
      });
    }

    for (const p of products) {
      const c = catOf(p);
      const ct = c ? categoryText(c, lang) : null;
      const url = `${SITE_URL}${L(`/products/${p.slug}`)}`;
      const name = nameOf(p);
      const specs = productSpecs(p.specs, lang)
        .map((s) => `<tr><th scope="row">${esc(s.name)}</th><td>${esc(s.value)}${s.unit ? ` ${esc(s.unit)}` : ''}</td></tr>`)
        .join('');
      const related = products.filter((x) => x.categoryId === p.categoryId && x.id !== p.id).slice(0, 4);
      const img = p.images[0];
      const alt = (lang === 'ka' && img?.alt) || `${name} ${p.model}`;
      page(`/products/${p.slug}`, {
        ...productMeta(p, lang, c?.slug),
        image: img?.url,
        lcp: img?.url,
        seed: { ...baseSeed, [`product:${p.slug}`]: p },
        images: p.images.map((i) => ({ ...i, alt: (lang === 'ka' && i.alt) || `${name} ${p.model}` })),
        type: 'product',
        lastmod: (p.updatedAt ?? p.createdAt).slice(0, 10),
        bc: [HOME, ...(c ? [{ name: ct.name, path: L(`/category/${c.slug}`) }] : []), { name, path: L(`/products/${p.slug}`) }],
        ld: [productLd(p, ct?.name, SITE_URL, url, lang, c?.slug)],
        body: `<article><h1>${esc(name)} ${esc(p.model)}</h1>
${img ? `<img src="${esc(img.url)}" alt="${esc(alt)}" width="${img.width}" height="${img.height}">` : ''}
<p>${esc(tt('brand'))}: ${esc(p.brand)} · ${esc(tt('model'))}: ${esc(p.model)} · ${esc(tt(p.availability))}${p.price !== null ? ` · ${p.price} ₾` : ''}</p>
<p>${esc(productDescription(p, lang, c?.slug))}</p>
${specs ? `<h2>${esc(tt('specs'))}</h2><table>${specs}</table>` : ''}
<p>${esc(tt('orderWhatsapp'))}: ${phoneLinks}</p>
${related.length ? `<h2>${esc(tt('related'))}</h2>${productLinks(related)}` : ''}</article>`,
      });
    }

    const service = settings.service ?? { title: 'სერვისი და შეკეთება', text: '', items: [] };
    const serviceTitle = tx(service.title, lang);
    page('/service', {
      ...serviceMeta(settings, lang),
      bc: [HOME, { name: serviceTitle, path: L('/service') }],
      ld: [store],
      seed: baseSeed,
      body: `<h1>${esc(serviceTitle)}</h1><p>${esc(tx(service.text, lang))}</p><h2>${esc(tt('whatWeDo'))}</h2><ul>${service.items
        .map((i) => `<li>${esc(tx(i, lang))}</li>`)
        .join('')}</ul>
<p>${phoneLinks}</p>`,
    });
    page('/contact', {
      ...contactMeta(settings, lang),
      bc: [HOME, { name: tt('contact'), path: L('/contact') }],
      ld: [store],
      seed: baseSeed,
      body: `<h1>${esc(tt('contact'))}</h1><address>${esc(tx(settings.address, lang))}<br>${phoneLinks}<br><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a><br>${esc(tx(settings.workingHours, lang))}</address>`,
    });
  }
  return pages;
}

/* --------------------------- modulepreload ------------------------ */
// Break the HTML → main JS → route chunk → data chunk waterfall: tell the
// browser up front which chunks the page will import (from Vite's manifest).
const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'));
const DATA_ENTRIES =
  (ENV.VITE_DATA_SOURCE ?? 'mock') === 'mock'
    ? ['src/services/mock/index.ts', 'src/mock/seed/products.json', 'src/mock/seed/categories.json']
    : [];
function preloads(entry) {
  const files = new Set();
  const walk = (key) => {
    const c = manifest[key];
    if (!c || c.isEntry) return;
    if (files.has(c.file)) return;
    files.add(c.file);
    (c.imports ?? []).forEach(walk);
  };
  [entry, ...DATA_ENTRIES].filter(Boolean).forEach(walk);
  // The entry's own static deps (react chunk) are already preloaded by Vite.
  const already = new Set((manifest['index.html']?.imports ?? []).map((k) => manifest[k].file));
  return [...files].filter((f) => !already.has(f)).map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`);
}
const ROUTE_ENTRY = (path) =>
  path.startsWith('/products/') ? 'src/pages/ProductPage.tsx'
  : path === '/service' ? 'src/pages/ServicePage.tsx'
  : path === '/contact' ? 'src/pages/ContactPage.tsx'
  : null;

/* ------------------------------ render ---------------------------- */
const GSC = (ENV.VITE_GSC_VERIFICATION ?? '').trim();
// The catalog data comes from Supabase: open the connection while the JS loads.
const DATA_ORIGIN = ENV.VITE_DATA_SOURCE === 'supabase' ? (ENV.VITE_SUPABASE_URL ?? '').replace(/\/$/, '') : '';
const href = (path) => `${SITE_URL}${path}`;

function render(template, page) {
  const title = fullTitle(page.title);
  const url = href(page.path);
  const bc = page.bc ? breadcrumbs(page.bc) : null;
  const ld = [...(page.ld ?? []), ...(bc ? [bc.ld] : [])];
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    `<meta name="robots" content="index, follow">`,
    GSC ? `<meta name="google-site-verification" content="${esc(GSC)}">` : '',
    `<link rel="canonical" href="${esc(url)}">`,
    // Reciprocal hreflang: every language version lists all three + x-default (Georgian).
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(href(langPath(l, page.base)))}">`),
    `<link rel="alternate" hreflang="x-default" href="${esc(href(langPath('ka', page.base)))}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:type" content="${page.type ?? 'website'}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:site_name" content="${BRAND}">`,
    `<meta property="og:locale" content="${OG_LOCALE[page.lang]}">`,
    ...LANGS.filter((l) => l !== page.lang).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}">`),
    `<meta property="og:image" content="${esc(abs(page.image))}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(page.description)}">`,
    `<meta name="twitter:image" content="${esc(abs(page.image))}">`,
    ld.length ? jsonLd(ld.length === 1 ? ld[0] : ld) : '',
    DATA_ORIGIN ? `<link rel="preconnect" href="${esc(DATA_ORIGIN)}" crossorigin>` : '',
    // The first product photo is the Largest Contentful Paint: fetch it right away.
    page.lcp ? `<link rel="preload" as="image" href="${esc(page.lcp)}" fetchpriority="high">` : '',
    ...preloads(ROUTE_ENTRY(page.base)),
  ]
    .filter(Boolean)
    .join('\n    ');

  return template
    .replace(/<html lang="[^"]*"/, `<html lang="${page.lang}"`)
    // RU/EN pages show no Georgian letters: don't force-download the Georgian font subset.
    .replace(page.lang === 'ka' ? /^$/ : /\s*<link rel="preload" href="\/fonts\/noto-sans-georgian-georgian\.woff2"[^>]*>/, '')
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="prerender"></div>', `<div id="prerender">${bc ? bc.html : ''}<main>${page.body}</main></div>`)
    .replace('<div id="root"></div>', `<div id="root"></div>${page.seed ? `\n    <script type="application/json" id="seed">${JSON.stringify(page.seed).replace(/</g, '\\u003c')}</script>` : ''}`);
}

function sitemap(pages) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages
    .map((p) => {
      // Language alternates (same set as the hreflang tags in the page).
      const alts = [...LANGS.map((l) => [l, langPath(l, p.base)]), ['x-default', langPath('ka', p.base)]]
        .map(([l, path]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(href(path))}"/>`)
        .join('');
      // Image entries help product photos appear in Google Images.
      const imgs = (p.images ?? [])
        .map((i) => `<image:image><image:loc>${esc(abs(i.url))}</image:loc></image:image>`)
        .join('');
      return `  <url><loc>${esc(href(p.path))}</loc><lastmod>${p.lastmod ?? today}</lastmod>${alts}${imgs}</url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
}

/* ------------------------------- main ----------------------------- */
const template = readFileSync(join(dist, 'index.html'), 'utf8');
if (!template.includes('<div id="prerender"></div>')) throw new Error('index.html is missing <div id="prerender"></div>');
const data = await loadData();
const pages = buildPages(data);

for (const page of pages) {
  // `/contact` → contact.html (not contact/index.html): Netlify, Vercel (cleanUrls)
  // and Cloudflare Pages all serve it at /contact with no trailing-slash redirect,
  // so the URL Google crawls is exactly the canonical one.
  const file = page.path === '/' ? join(dist, 'index.html') : join(dist, `${page.path}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(template, page));
}
// SPA fallback for unknown URLs / admin: untouched shell, noindex.
writeFileSync(
  join(dist, '200.html'),
  template.replace('<meta name="description"', '<meta name="robots" content="noindex">\n    <meta name="description"'),
);
writeFileSync(join(dist, 'sitemap.xml'), sitemap(pages));
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`prerendered ${pages.length} pages + sitemap.xml (${pages.length} urls) + robots.txt`);
