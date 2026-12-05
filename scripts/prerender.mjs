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

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const BRAND = 'DM Service Georgia';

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
const SITE_URL = (ENV.VITE_SITE_URL ?? 'https://dmservice.ge').replace(/\/$/, '');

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
    const [products, categories, [settings]] = await Promise.all([
      get('products?select=id,slug,name,model,brand,categoryId:category_id,description,images,specs,availability,price,published,createdAt:created_at,updatedAt:updated_at&published=is.true&order=created_at.desc'),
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
const truncate = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).trimEnd()}…`);
const jsonLd = (o) => `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

function breadcrumbs(items) {
  return {
    html: `<nav aria-label="breadcrumb"><ol>${items
      .map((i) => `<li><a href="${esc(i.path)}">${esc(i.name)}</a></li>`)
      .join('')}</ol></nav>`,
    ld: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.name, item: `${SITE_URL}${i.path}` })),
    },
  };
}

const productLinks = (list) =>
  `<ul>${list
    .map((p) => `<li><a href="/products/${esc(p.slug)}">${esc(p.name)} ${esc(p.model)}</a> — ${esc(p.brand)}</li>`)
    .join('')}</ul>`;

const HOME = { name: 'პროდუქცია', path: '/' };
const AVAIL = { in_stock: 'მარაგშია', on_order: 'შეკვეთით', out_of_stock: 'ამოიწურა' };
const SCHEMA_AVAIL = {
  in_stock: 'https://schema.org/InStock',
  on_order: 'https://schema.org/PreOrder',
  out_of_stock: 'https://schema.org/OutOfStock',
};

/* ------------------------------ pages ----------------------------- */
function buildPages({ products, categories, settings }) {
  const catById = new Map(categories.map((c) => [c.id, c]));
  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const org = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: settings.companyName ?? BRAND,
    url: SITE_URL,
    telephone: settings.phone,
    email: settings.email,
    address: { '@type': 'PostalAddress', streetAddress: settings.address, addressLocality: 'ბათუმი', addressCountry: 'GE' },
    openingHours: settings.workingHours,
  };
  const pages = [];

  // Homepage = the full catalog: every category and every product link.
  pages.push({
    path: '/',
    title: `${BRAND} — ტუმბოები, ძრავები, სერვისი ბათუმში`,
    description: truncate(`ტუმბოები, ჭაბურღილის ძრავები, საკისრები, ელექტრო აღჭურვილობა, ტივტივები და სარწყავი მილები. ${settings.address}, ${settings.phone}.`, 160),
    ld: [org],
    body: `<h1>ყველა პროდუქცია</h1>
<nav aria-label="კატეგორიები"><ul>${categories.map((c) => `<li><a href="/category/${esc(c.slug)}">${esc(c.name)}</a></li>`).join('')}</ul></nav>
${productLinks(newest)}`,
  });

  for (const c of categories) {
    const items = newest.filter((p) => p.categoryId === c.id);
    pages.push({
      path: `/category/${c.slug}`,
      title: `${c.name} — კატალოგი`,
      description: truncate(`${c.name}: ${c.description}. ${items.length} პროდუქტი მარაგში და შეკვეთით.`, 160),
      image: c.image,
      bc: [HOME, { name: c.name, path: `/category/${c.slug}` }],
      ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.name, description: c.description, url: `${SITE_URL}/category/${c.slug}` }],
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
      title: `${p.name} ${p.model}`,
      description: truncate(`${p.brand} ${p.model} — ${p.description}`, 160),
      image: p.images[0]?.url,
      type: 'product',
      bc: [HOME, ...(c ? [{ name: c.name, path: `/category/${c.slug}` }] : []), { name: p.name, path: `/products/${p.slug}` }],
      ld: [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.name,
          model: p.model,
          sku: p.model,
          brand: { '@type': 'Brand', name: p.brand },
          description: p.description,
          image: p.images.map((i) => abs(i.url)),
          category: c?.name,
          url,
          additionalProperty: p.specs.map((s) => ({ '@type': 'PropertyValue', name: s.name, value: s.value, ...(s.unit ? { unitText: s.unit } : {}) })),
          ...(p.price !== null
            ? { offers: { '@type': 'Offer', price: p.price, priceCurrency: 'GEL', availability: SCHEMA_AVAIL[p.availability], url } }
            : {}),
        },
      ],
      body: `<article><h1>${esc(p.name)} ${esc(p.model)}</h1>
${p.images[0] ? `<img src="${esc(p.images[0].url)}" alt="${esc(p.images[0].alt ?? `${p.name} ${p.model}`)}" width="${p.images[0].width}" height="${p.images[0].height}">` : ''}
<p>მწარმოებელი: ${esc(p.brand)} · მოდელი: ${esc(p.model)} · ${esc(AVAIL[p.availability])}${p.price !== null ? ` · ${p.price} ₾` : ''}</p>
<p>${esc(p.description)}</p>
${specs ? `<h2>ტექნიკური მახასიათებლები</h2><table>${specs}</table>` : ''}
<p>შეკვეთა: <a href="tel:${esc((settings.phone ?? '').replace(/\s/g, ''))}">${esc(settings.phone)}</a></p>
${related.length ? `<h2>მსგავსი პროდუქცია</h2>${productLinks(related)}` : ''}</article>`,
    });
  }

  const service = settings.service ?? { title: 'სერვისი და შეკეთება', text: '', items: [] };
  pages.push({
    path: '/service',
    title: service.title,
    description: truncate(`${service.text} ${settings.address}, ${settings.phone}`, 160),
    bc: [HOME, { name: service.title, path: '/service' }],
    ld: [org],
    body: `<h1>${esc(service.title)}</h1><p>${esc(service.text)}</p><ul>${service.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
<p><a href="tel:${esc((settings.phone ?? '').replace(/\s/g, ''))}">${esc(settings.phone)}</a></p>`,
  });
  pages.push({
    path: '/contact',
    title: 'კონტაქტი',
    description: truncate(`დაგვიკავშირდით: ${settings.phone}, ${settings.address}. ${settings.workingHours}`, 160),
    bc: [HOME, { name: 'კონტაქტი', path: '/contact' }],
    ld: [org],
    body: `<h1>კონტაქტი</h1><address>${esc(settings.address)}<br><a href="tel:${esc((settings.phone ?? '').replace(/\s/g, ''))}">${esc(settings.phone)}</a><br><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a><br>${esc(settings.workingHours)}</address>`,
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
  const title = page.title.includes(BRAND) ? page.title : `${page.title} | ${BRAND}`;
  const url = `${SITE_URL}${page.path === '/' ? '/' : page.path}`;
  const bc = page.bc ? breadcrumbs(page.bc) : null;
  const ld = [...(page.ld ?? []), ...(bc ? [bc.ld] : [])];
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    `<meta name="robots" content="index, follow">`,
    `<link rel="canonical" href="${esc(url)}">`,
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

function sitemap(pages, products) {
  const lastmod = new Map(products.map((p) => [`/products/${p.slug}`, (p.updatedAt ?? p.createdAt).slice(0, 10)]));
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages
    .map((p) => {
      const pri = p.path === '/' ? '1.0' : p.path.startsWith('/products/') ? '0.8' : '0.7';
      return `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${lastmod.get(p.path) ?? today}</lastmod><priority>${pri}</priority></url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/* ------------------------------- main ----------------------------- */
const template = readFileSync(join(dist, 'index.html'), 'utf8');
if (!template.includes('<div id="prerender"></div>')) throw new Error('index.html is missing <div id="prerender"></div>');
const data = await loadData();
const pages = buildPages(data);

for (const page of pages) {
  const file = page.path === '/' ? join(dist, 'index.html') : join(dist, page.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(template, page));
}
// SPA fallback for unknown URLs / admin: untouched shell, noindex.
writeFileSync(
  join(dist, '200.html'),
  template.replace('<meta name="description"', '<meta name="robots" content="noindex">\n    <meta name="description"'),
);
writeFileSync(join(dist, 'sitemap.xml'), sitemap(pages, data.products));
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`prerendered ${pages.length} pages + sitemap.xml (${pages.length} urls) + robots.txt`);
