# SEO — DM Service Georgia

The site has one indexed language: **Georgian (`ka`)**. The EN / RU buttons run
Google Translate in the visitor's browser. That helps visitors, but Google does
not index those translations, so the site cannot rank for English or Russian
searches yet. See "Multilingual SEO (not implemented)" below.

## How it works

| Piece | Where |
|---|---|
| Titles, descriptions, keyword mapping, JSON-LD builders | `src/seo/shared.js`: **the only place to change SEO text** |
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
- A self-referencing canonical, plus `hreflang="ka"` and `x-default` pointing to
  itself.
- Open Graph tags and `og:locale=ka_GE`.
- One `<h1>` and the real text content in the pre-rendered HTML.
- JSON-LD:
  - Home: `Store` and `WebSite`.
  - Category: `CollectionPage` with an `ItemList` of products, and `BreadcrumbList`.
  - Product: `Product` (with `Offer` only when there is a real price in GEL) and `BreadcrumbList`.
  - Service and contact: `Store` and `BreadcrumbList`.
- A `sitemap.xml` entry with `lastmod` from the product data and image entries.
- Search result pages (`/?q=…`) are `noindex`. `/admin` is disallowed in
  robots.txt. The SPA fallback `200.html` is `noindex`.

## Keyword mapping (Georgian)

One main search intent per page. The `CATEGORY_META` entries in `shared.js` are keyed by category slug.

| Page | Main intent |
|---|---|
| `/` | წყლის ტუმბოები, ჭაბურღილის ძრავები (catalog) |
| `/category/pumps` | წყლის ტუმბო, წყლის საქაჩი ტუმბო, ზედაპირული / თვითშემწოვი / ჭაბურღილის ტუმბო |
| `/category/vertical-pumps` | ვერტიკალური ტუმბო, მრავალსაფეხურიანი, წნევის გამაძლიერებელი |
| `/category/borehole-motors` | ჭაბურღილის ძრავი, ჩასაძირი ძრავა 4" / 6" |
| `/category/bearings` | საკისრები (SKF, FAG, NSK) |
| `/category/electrical` | ტუმბოს ავტომატიკა, მართვის პანელი, სიხშირის გარდამქმნელი |
| `/category/float-switches` | ტივტივა, წყლის დონის რეგულატორი |
| `/category/irrigation-pipes` | სარწყავი მილები, წვეთოვანი მილი |
| `/category/misc` | ჰიდროფორი, წნევის რელე, მანომეტრი |
| `/products/*` | `<name> <model> — ფასი` (brand + model + price searches) |
| `/service` | ტუმბოების შეკეთება ბათუმში |

These lists come from keyword research candidates. No search-volume figures were
measured or assumed. Check real queries in Google Search Console after launch
and adjust `shared.js`.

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
7. Do not add Google Translate markup or translated text to the static HTML.
   Translated pages need their own URLs (see below).
8. New pages must be added to the prerender script, the sitemap (automatic for
   prerendered pages) and the `seo:check` expectations.

## Multilingual SEO (not implemented)

Ranking for English and Russian queries needs real translated pages:

- URLs `/ka/…`, `/en/…`, `/ru/…`;
- translated product and category content stored in the database;
- reciprocal hreflang;
- a translated sitemap;
- 301 redirects from the current URLs.

This changes the site's routes, the admin panel (per-language fields) and the
database. It was deliberately **not** done, because the owner asked not to change
the site or the admin. Plan it as a separate project.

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
