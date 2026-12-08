# SEO — DM Service Georgia

The site is indexed in three languages, each with its own URLs:

| Language | URLs | Example |
|---|---|---|
| Georgian (default, `x-default`) | no prefix | `/category/pumps` |
| Russian | `/ru` | `/ru/category/pumps` |
| English | `/en` | `/en/category/pumps` |

Every public page (home, categories, products, service, contact) exists in all
three. The admin panel and the database are Georgian only and were not changed.

## How it works

| Piece | Where |
|---|---|
| Titles, descriptions, keyword mapping (ka/ru/en), JSON-LD builders | `src/seo/shared.js`: **the only place to change SEO text** |
| Interface text, category / admin-text / product-name / spec translations, search words | `src/i18n/dict.js` |
| Live pages set head tags from it | `src/hooks/useSeo.ts` plus each page (`CatalogPage`, `ProductPage`, `ServicePage`, `ContactPage`) |
| Static HTML for crawlers, `sitemap.xml`, `robots.txt` | `scripts/prerender.mjs` (runs inside `npm run build`) |
| Automated audit | `npm run seo:check` (after a build) |

`shared.js` is plain JavaScript, so the React app and the Node prerender script
both import the same functions. The static HTML and the live page therefore
always have the same title, description and structured data.

## What every indexable page has

- A unique `<title>`, at most about 70 characters. The `| DM Service Georgia`
  suffix is added only when it fits (`fullTitle`).
- A meta description of 70–170 characters that describes the real page content.
- A self-referencing canonical, plus reciprocal `hreflang` links to the `ka`,
  `ru` and `en` versions and `x-default` (Georgian). `<html lang>` matches.
- Open Graph (`og:locale` + `og:locale:alternate`) and Twitter card tags.
- One `<h1>` and the real text content in the pre-rendered HTML.
- JSON-LD:
  - Home: `Store` and `WebSite`.
  - Category: `CollectionPage` with an `ItemList` of products, and `BreadcrumbList`.
  - Product: `Product` (with `Offer` only when there is a real price in GEL) and `BreadcrumbList`.
  - Service and contact: `Store` and `BreadcrumbList`.
- A `sitemap.xml` entry with `lastmod`, the three language alternates
  (`xhtml:link`) and image entries. Only published products are included;
  unpublished and deleted ones disappear at the next build.
- Search result pages (`/?q=…`) are `noindex`. `/admin` is disallowed in
  robots.txt. The SPA fallback `200.html` is `noindex`.

## Keyword mapping

One main search intent per page and language (`HOME_META` / `CATEGORY_META` in
`shared.js`, keyed by category slug).

| Page | Georgian | Russian | English |
|---|---|---|---|
| `/` | წყლის ტუმბოები, ჭაბურღილის ძრავები | водяные насосы, насосы в Грузии, двигатели для скважин | water pumps Georgia, borehole motors |
| `pumps` | წყლის ტუმბო, ზედაპირული / თვითშემწოვი | водяные насосы, самовсасывающие | water pumps, self-priming |
| `vertical-pumps` | ვერტიკალური ტუმბო, მრავალსაფეხურიანი | вертикальные насосы | vertical pumps, industrial |
| `borehole-motors` | ჭაბურღილის ძრავი, ჩასაძირი ძრავა | двигатели для скважин, погружные | borehole motors, submersible |
| `bearings` | საკისრები | подшипники | bearings |
| `electrical` | ტუმბოს ავტომატიკა, მართვის პანელი | автоматика для насосов | pump controls |
| `float-switches` | ტივტივა | поплавковые выключатели | float switches |
| `irrigation-pipes` | სარწყავი მილები | трубы для полива, насосы для полива | irrigation pipes |
| `misc` | ჰიდროფორი, წნევის რელე | гидроаккумуляторы, реле давления | pressure tanks |
| `/products/*` | `<name> <model> — ფასი` | `<name> <model> — цена` | `<name> <model> — price` |
| `/service` | ტუმბოების შეკეთება ბათუმში | ремонт насосов в Батуми | pump repair in Batumi |

No search-volume figures were measured or assumed. Check real queries in Google
Search Console after launch and adjust `shared.js`.

## How RU/EN content is produced (no admin changes)

- **Interface:** `UI` in `dict.js`.
- **Categories:** `CATEGORY_I18N` by slug. A category added later in the admin
  shows its Georgian name on RU/EN pages until a translation is added there.
- **Admin texts** (address, working hours, tagline, service page): `TEXT_I18N`,
  keyed by the exact Georgian wording. If the owner edits one of these texts,
  the RU/EN pages show the Georgian text until the new wording is added.
- **Product names:** phrase rules (`NAME_RULES`). A product whose name matches
  no rule automatically gets "<category noun> <brand>" plus its model, so every
  new product has a clean RU/EN title, URL, meta, JSON-LD, alt text and sitemap
  entry with no extra work.
- **Product descriptions:** the Georgian free text is not machine-translated.
  RU/EN pages get a description written from real data (name, model, brand,
  price, availability, category, shop location).
- **Specifications:** spec names, units and Georgian values via dictionaries.
  A row that has no translation is left out on RU/EN pages instead of being
  shown half in Georgian.
- **Search:** one-word RU/EN searches ("насос", "pump") are mapped to the
  Georgian word (`SEARCH_TERMS`); brand/model searches work in any language.

## Rules (keep these)

1. Change SEO text only in `src/seo/shared.js`. Never hard-code titles or
   descriptions in pages or in the prerender script.
2. Metadata must describe what is on the page. No keyword stuffing, hidden text,
   doorway or city pages.
3. Local SEO: the business is in **Batumi** and delivers across Georgia. Do not
   target Tbilisi, Kutaisi or other cities until the business confirms it serves
   them. Never invent addresses or branches.
4. Structured data uses only real data: real prices (GEL), real availability. No
   `Offer` for "price on request", and no fake reviews or ratings.
5. `BUSINESS.openingHours` in `shared.js` must match the working hours set in the
   admin.
6. After every change that touches pages, routes or SEO, run
   `npm run build && npm run seo:check`. It must report 0 errors.
7. No Google Translate: translations live in `dict.js` / `shared.js` and every
   language has its own URLs.
8. New pages must be added in all three languages: the React routes
   (`publicRoutes` in `App.tsx`), the prerender script and the `seo:check`
   expectations. `seo:check` fails on Georgian text in RU/EN titles or
   descriptions and on non-reciprocal hreflang.

## Google services

All optional, set as Vercel environment variables (then redeploy):

| Variable | What it does |
|---|---|
| `VITE_GA_ID` | Google Analytics 4 (`G-…`). Loaded after the page, while idle. Sends page views (per language) and the events `view_item`, `whatsapp_click`, `phone_call`. Never runs on `/admin`. |
| `VITE_GSC_VERIFICATION` | Search Console "HTML tag" verification code; added to every page. (DNS verification of the domain works too and needs no variable.) |

In GA4, mark `whatsapp_click` and `phone_call` as key events to count enquiries.

## Performance

- The first product photo (the LCP element) is preloaded in the static HTML and
  the Supabase connection is opened early (`preconnect`).
- RU/EN pages do not preload the Georgian font subset.
- Static assets are cached for a year (`vercel.json`).

## Domain and after deployment

The production domain is **dmservicegeorgia.ge** (Vercel). Until it is
connected, Vercel builds use the project's own address
(`VERCEL_PROJECT_PRODUCTION_URL`, i.e. `dmservicegeorgia.vercel.app`), so
canonicals never point at a domain that does not work yet. Once the domain is
added in Vercel, that variable becomes the custom domain and the next build
switches canonicals, sitemap and JSON-LD to it automatically. Setting
`VITE_SITE_URL=https://dmservicegeorgia.ge` in Vercel does the same explicitly.
`vercel.json` already redirects `www.dmservicegeorgia.ge` to the bare domain.

1. In Vercel → Settings → Domains, add `dmservicegeorgia.ge` and
   `www.dmservicegeorgia.ge`, and create the DNS records Vercel shows at the
   registrar. Then redeploy.
2. Add the domain to Google Search Console and submit `/sitemap.xml`.
3. Create or claim the Google Business Profile for the Batumi shop. Use the same
   name, address and phone as on the site, and the domain as its website.
4. Test a few pages in Google's Rich Results Test.
