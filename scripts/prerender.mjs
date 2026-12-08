// Post-build pre-rendering for SEO (no headless browser, no extra deps).
//
// For every public route it writes dist/<route>/index.html containing:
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
      getAll('products?select=id,slug,name,model,brand,categoryId:category_id,description,images,specs,availability,price,published,createdAt:created_at,updatedAt:updated_at&published=is.true&order=created_at.desc,id.asc'),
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

const productLinks = (list) =>
  `<ul>${list
    .map((p) => `<li><a href="/products/${esc(p.slug)}">${esc(p.name)} ${esc(p.model)}</a> — ${esc(p.brand)}</li>`)
    .join('')}</ul>`;

const HOME = { name: 'პროდუქცია', path: '/' };
const AVAIL = { in_stock: 'მარაგშია', on_order: 'შეკვეთით', out_of_stock: 'ამოიწურა' };

/* ------------------------------ pages ----------------------------- */
function buildPages({ products, categories, settings }) {
  const catById = new Map(categories.map((c) => [c.id, c]));
  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const store = storeLd(settings, SITE_URL);
  const phoneLinks = [settings.phone, settings.phone2]
    .filter((p) => p && p.trim())
    .map((p) => `<a href="tel:${esc(p.replace(/[^\d+]/g, ''))}">${esc(p.trim())}</a>`)
    .join(', ');
  const lastmodOf = (list) => list.reduce((m, p) => ((p.updatedAt ?? p.createdAt) > m ? (p.updatedAt ?? p.createdAt) : m), '').slice(0, 10) || undefined;
  const pages = [];

  // Homepage = the full catalog: every category and every product link.
  pages.push({
    path: '/',
    ...homeMeta(),
    ld: [store, websiteLd(settings, SITE_URL)],
    lastmod: lastmodOf(products),
    body: `<h1>ყველა პროდუქცია</h1>
<nav aria-label="კატეგორიები"><ul>${categories.map((c) => `<li><a href="/category/${esc(c.slug)}">${esc(c.name)}</a></li>`).join('')}</ul></nav>
${productLinks(newest)}`,
  });

  for (const c of categories) {
    const items = newest.filter((p) => p.categoryId === c.id);
    const meta = categoryMeta(c);
    pages.push({
      path: `/category/${c.slug}`,
      ...meta,
      image: c.image,
      lastmod: lastmodOf(items),
      bc: [HOME, { name: c.name, path: `/category/${c.slug}` }],
      ld: [collectionLd(c, meta, items, SITE_URL, (slug) => `/products/${slug}`)],
      body: `<h1>${esc(c.name)}</h1><p>${esc(c.description)}</p>${productLinks(items)}`,
    });
  }

  for (const p of products) {
    const c = catById.get(p.categoryId);
    const url = `${SITE_URL}/products/${p.slug}`;
    const specs = p.specs
      .map((s) => `<tr><th scope="row">${esc(s.name)}</th><td>${esc(s.value)}${s.unit ? ` ${esc(s.unit)}` : ''}</td></tr>`)
      .join('');
    const related = products.filter((x) => x.categoryId === p.categoryId && x.id !== p.id).slice(0, 4);
    pages.push({
      path: `/products/${p.slug}`,
      ...productMeta(p),
      image: p.images[0]?.url,
      images: p.images,
      type: 'product',
      lastmod: (p.updatedAt ?? p.createdAt).slice(0, 10),
      bc: [HOME, ...(c ? [{ name: c.name, path: `/category/${c.slug}` }] : []), { name: p.name, path: `/products/${p.slug}` }],
      ld: [productLd(p, c?.name, SITE_URL, url)],
      body: `<article><h1>${esc(p.name)} ${esc(p.model)}</h1>
${p.images[0] ? `<img src="${esc(p.images[0].url)}" alt="${esc(p.images[0].alt ?? `${p.name} ${p.model}`)}" width="${p.images[0].width}" height="${p.images[0].height}">` : ''}
<p>მწარმოებელი: ${esc(p.brand)} · მოდელი: ${esc(p.model)} · ${esc(AVAIL[p.availability])}${p.price !== null ? ` · ${p.price} ₾` : ''}</p>
<p>${esc(p.description)}</p>
${specs ? `<h2>ტექნიკური მახასიათებლები</h2><table>${specs}</table>` : ''}
<p>შეკვეთა: ${phoneLinks}</p>
${related.length ? `<h2>მსგავსი პროდუქცია</h2>${productLinks(related)}` : ''}</article>`,
    });
  }

  const service = settings.service ?? { title: 'სერვისი და შეკეთება', text: '', items: [] };
  pages.push({
    path: '/service',
    ...serviceMeta(settings),
    bc: [HOME, { name: service.title, path: '/service' }],
    ld: [store],
    body: `<h1>${esc(service.title)}</h1><p>${esc(service.text)}</p><ul>${service.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
<p>${phoneLinks}</p>`,
  });
  pages.push({
    path: '/contact',
    ...contactMeta(settings),
    bc: [HOME, { name: 'კონტაქტი', path: '/contact' }],
    ld: [store],
    body: `<h1>კონტაქტი</h1><address>${esc(settings.address)}<br>${phoneLinks}<br><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a><br>${esc(settings.workingHours)}</address>`,
  });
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
function render(template, page) {
  const title = fullTitle(page.title);
  const url = `${SITE_URL}${page.path === '/' ? '/' : page.path}`;
  const bc = page.bc ? breadcrumbs(page.bc) : null;
  const ld = [...(page.ld ?? []), ...(bc ? [bc.ld] : [])];
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    `<meta name="robots" content="index, follow">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<link rel="alternate" hreflang="ka" href="${esc(url)}">`,
    `<link rel="alternate" hreflang="x-default" href="${esc(url)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:type" content="${page.type ?? 'website'}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:site_name" content="${BRAND}">`,
    `<meta property="og:locale" content="ka_GE">`,
    `<meta property="og:image" content="${esc(abs(page.image))}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ld.length ? jsonLd(ld.length === 1 ? ld[0] : ld) : '',
    ...preloads(ROUTE_ENTRY(page.path)),
  ].join('\n    ');

  return template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="prerender"></div>', `<div id="prerender">${bc ? bc.html : ''}<main>${page.body}</main></div>`);
}

function sitemap(pages) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages
    .map((p) => {
      const loc = `${SITE_URL}${p.path}`;
      // Image entries help product photos appear in Google Images.
      const imgs = (p.images ?? [])
        .map((i) => `<image:image><image:loc>${esc(abs(i.url))}</image:loc></image:image>`)
        .join('');
      return `  <url><loc>${esc(loc)}</loc><lastmod>${p.lastmod ?? today}</lastmod>${imgs}</url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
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
