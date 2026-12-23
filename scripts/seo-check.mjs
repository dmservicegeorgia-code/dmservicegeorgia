// Automated SEO audit of the production build (run after `npm run build`):
//   npm run seo:check
// Fails (exit 1) on any error; prints warnings for things worth a look.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { langPath, LANGS, splitLang } from '../src/i18n/dict.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const errors = [];
const warnings = [];
const err = (page, msg) => errors.push(`${page}: ${msg}`);
const warn = (page, msg) => warnings.push(`${page}: ${msg}`);

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === 'assets' || f === '.vite' ? [] : htmlFiles(p);
    return f.endsWith('.html') && f !== '200.html' ? [p] : [];
  });
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const one = (html, re) => html.match(re)?.[1];

const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
const siteUrl = robots.match(/Sitemap:\s*(\S+)\/sitemap\.xml/)?.[1];
if (!siteUrl) err('robots.txt', 'no Sitemap line');
if (!/Disallow: \/admin/.test(robots)) err('robots.txt', '/admin is not disallowed');

const pages = new Map();
for (const file of htmlFiles(dist)) {
  const rel = relative(dist, file).split('\\').join('/');
  if (rel !== 'index.html' && rel.endsWith('/index.html')) err(rel, 'use <path>.html, not <path>/index.html (avoids trailing-slash redirects)');
  const path = rel === 'index.html' ? '/' : `/${rel.replace(/\.html$/, '')}`;
  pages.set(path, readFileSync(file, 'utf8'));
}

const titles = new Map();
const descriptions = new Map();
for (const [path, html] of pages) {
  const url = `${siteUrl}${path}`;
  const title = decode(one(html, /<title>([\s\S]*?)<\/title>/) ?? '');
  const desc = decode(one(html, /<meta name="description" content="([^"]*)"/) ?? '');
  const canonical = one(html, /<link rel="canonical" href="([^"]*)"/);
  const lang = one(html, /<html[^>]*\slang="([^"]+)"/);
  const { lang: urlLang, path: base } = splitLang(path);
  const prerender = one(html, /<div id="prerender">([\s\S]*?)<\/div>\s*(?:<\/body>|<script)/) ?? '';

  if (!title) err(path, 'missing <title>');
  else if (title.length > 75) warn(path, `long title (${title.length} chars): ${title}`);
  if (!desc) err(path, 'missing meta description');
  else if (desc.length < 70 || desc.length > 170) warn(path, `description length ${desc.length}`);
  if (canonical !== url) err(path, `canonical ${canonical} ≠ ${url}`);
  if (lang !== urlLang) err(path, `html lang="${lang}", URL language ${urlLang}`);
  if (urlLang !== 'ka' && /[\u10A0-\u10FF]/.test(`${title} ${desc}`)) err(path, 'Georgian text in RU/EN title or description');
  if (/noindex/.test(one(html, /<meta name="robots" content="([^"]*)"/) ?? '')) err(path, 'indexable page has noindex');
  // Reciprocal hreflang: all three languages + x-default (Georgian), each an existing page.
  for (const hl of [...LANGS, 'x-default']) {
    const href = one(html, new RegExp(`<link rel="alternate" hreflang="${hl}" href="([^"]*)"`));
    const want = `${siteUrl}${langPath(hl === 'x-default' ? 'ka' : hl, base)}`;
    if (href !== want) err(path, `hreflang ${hl} = ${href}, expected ${want}`);
  }
  if (!new RegExp(`<link rel="alternate" hreflang="${urlLang}" href="${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(html)) err(path, 'hreflang does not include the page itself');
  if (/translate\.google|goog-te|translate_a/.test(html)) err(path, 'Google Translate markup in static HTML');

  const h1s = prerender.match(/<h1[\s>]/g) ?? [];
  if (h1s.length !== 1) err(path, `${h1s.length} <h1> in pre-rendered content`);
  for (const img of prerender.match(/<img [^>]*>/g) ?? []) if (!/\salt="[^"]+"/.test(img)) err(path, 'image without alt');

  // JSON-LD must parse and contain the expected types.
  const types = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      for (const o of [data].flat()) types.push(o['@type']);
      for (const o of [data].flat()) {
        if (o['@type'] === 'Product') {
          // Brand is optional for Google; products with a placeholder brand ("#") omit it.
          if (!o.name || !o.image?.length || (o.brand && !o.brand.name)) err(path, 'Product JSON-LD incomplete');
          if (o.offers && (o.offers.priceCurrency !== 'GEL' || !(Number(o.offers.price) >= 0))) err(path, 'bad Offer');
        }
      }
    } catch (e) {
      err(path, `invalid JSON-LD: ${e.message}`);
    }
  }
  const need = base === '/' ? ['Store', 'WebSite'] : base.startsWith('/products/') ? ['Product', 'BreadcrumbList'] : base.startsWith('/category/') ? ['CollectionPage', 'BreadcrumbList'] : ['Store', 'BreadcrumbList'];
  for (const tw of ['twitter:title', 'twitter:description', 'twitter:image']) if (!html.includes(`<meta name="${tw}"`)) err(path, `missing ${tw}`);
  for (const t of need) if (!types.includes(t)) err(path, `missing ${t} JSON-LD`);

  // Every internal link in the static HTML must point at a real page.
  for (const m of prerender.matchAll(/<a href="(\/[^"#?]*)"/g)) if (!pages.has(m[1])) err(path, `broken link ${m[1]}`);

  if (titles.has(title)) err(path, `duplicate title with ${titles.get(title)}`);
  titles.set(title, path);
  if (descriptions.has(desc)) warn(path, `duplicate description with ${descriptions.get(desc)}`);
  descriptions.set(desc, path);
}

// Every hreflang target is a real page.
for (const [path, html] of pages)
  for (const m of html.matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)"/g))
    if (!pages.has(m[1].slice(siteUrl.length) || '/')) err(path, `hreflang target missing: ${m[1]}`);

// Sitemap ⇔ pages.
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const locs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1])));
if ((sitemap.match(/<xhtml:link /g) ?? []).length !== locs.size * (LANGS.length + 1)) err('sitemap.xml', 'every URL needs ka/ru/en/x-default alternates');
for (const path of pages.keys()) if (!locs.has(`${siteUrl}${path}`)) err('sitemap.xml', `missing ${path}`);
for (const loc of locs) if (!pages.has(loc.slice(siteUrl.length) || '/')) err('sitemap.xml', `unknown URL ${loc}`);

const shell = readFileSync(join(dist, '200.html'), 'utf8');
if (!/<meta name="robots" content="noindex">/.test(shell)) err('200.html', 'SPA fallback must be noindex');

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`\nSEO check: ${pages.size} pages, ${locs.size} sitemap URLs, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
