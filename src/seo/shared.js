// Single source of truth for search-engine metadata.
//
// Plain JavaScript on purpose: the React pages (via useSeo) AND the post-build
// prerender script (scripts/prerender.mjs, plain Node) import this file, so the
// <title>, description and JSON-LD a crawler reads in the static HTML are
// exactly what the live page sets after it loads. Change SEO text here only.
//
// Rules (see SEO.md): titles/descriptions describe what is really on the page,
// one primary keyword per page, no keyword stuffing, no hidden text, only
// cities the business really serves (Batumi + delivery across Georgia).

export const BRAND = 'DM Service Georgia';

/** Facts used in structured data. Keep in sync with the real business. */
export const BUSINESS = {
  city: 'ბათუმი',
  region: 'აჭარა',
  country: 'GE',
  /** schema.org opening hours; the human text lives in admin settings. */
  openingHours: ['Mo-Sa 09:00-19:00'],
  areaServed: 'საქართველო',
};

export const HOME_META = {
  title: 'წყლის ტუმბოები და ჭაბურღილის ძრავები',
  description:
    'წყლის საქაჩი ტუმბოები, ჭაბურღილის ძრავები, საკისრები და სარწყავი სისტემები. იხილეთ პროდუქციის კატალოგი და ტექნიკური მახასიათებლები.',
};

/**
 * Keyword mapping per category slug (one main search intent per page).
 * Categories created later in the admin fall back to their name/description.
 */
export const CATEGORY_META = {
  pumps: {
    title: 'წყლის ტუმბოები — ზედაპირული, თვითშემწოვი და ჭაბურღილის',
    description:
      'წყლის საქაჩი ტუმბოები სახლისთვის, აგარაკისთვის და მორწყვისთვის: ზედაპირული, თვითშემწოვი, ცენტრიდანული და ჭაბურღილის ტუმბოები. ფასები და მახასიათებლები.',
  },
  'vertical-pumps': {
    title: 'ვერტიკალური ტუმბოები — მრავალსაფეხურიანი, მაღალი წნევის',
    description:
      'ვერტიკალური მრავალსაფეხურიანი ტუმბოები წყლის წნევის გასაძლიერებლად, სამრეწველო და სარწყავი სისტემებისთვის. Grundfos, DAB, Pedrollo, Wilo — ფასები და მახასიათებლები.',
  },
  'borehole-motors': {
    title: 'ჭაბურღილის ძრავები — 4" და 6" ჩასაძირი ძრავები',
    description:
      'ჭაბურღილის ტუმბოს ჩასაძირი ძრავები 4" და 6", ერთფაზიანი და სამფაზიანი. Franklin Electric, Pedrollo და სხვა — ფასები, სიმძლავრე და ტექნიკური მონაცემები.',
  },
  bearings: {
    title: 'საკისრები ტუმბოებისა და ელექტროძრავებისთვის',
    description:
      'ბურთულოვანი საკისრები ტუმბოებისა და ელექტროძრავებისთვის: SKF, FAG, NSK. ზომები, დატვირთვა და ფასები ერთ გვერდზე.',
  },
  electrical: {
    title: 'ტუმბოს ავტომატიკა და მართვის პანელები',
    description:
      'ტუმბოს მართვის პანელები, წნევის რეგულატორები, სიხშირის გარდამქმნელები, ძრავის დამცავი ავტომატები და ჩასაძირი კაბელი. ფასები და მახასიათებლები.',
  },
  'float-switches': {
    title: 'ტივტივები — წყლის დონის რეგულატორები',
    description:
      'ტივტივა წყლის დონის სამართავად რეზერვუარში, ჭაში და დრენაჟის ჭაში: 3–20 მ კაბელით, შევსების და დაცლის რეჟიმი. ფასები და მოდელები.',
  },
  'irrigation-pipes': {
    title: 'სარწყავი მილები — წვეთოვანი და პოლიეთილენის მილები',
    description:
      'სარწყავი მილები ბაღისა და ფერმისთვის: წვეთოვანი მილი 16 მმ, PE მილები 32–50 მმ და ბრტყელი სარწყავი შლანგი. ფასი მეტრზე.',
  },
  misc: {
    title: 'ჰიდროფორები, წნევის რელე და ტუმბოს აქსესუარები',
    description:
      'ჰიდროფორის ავზები 24–100 ლ, წნევის რელე, მანომეტრები და ფიტინგები ტუმბოს სისტემის ასაწყობად. ფასები და მახასიათებლები.',
  },
};

const AVAIL_TEXT = { in_stock: 'მარაგშია', on_order: 'შეკვეთით', out_of_stock: 'ამოიწურა' };
const AVAIL_SCHEMA = {
  in_stock: 'https://schema.org/InStock',
  on_order: 'https://schema.org/PreOrder',
  out_of_stock: 'https://schema.org/OutOfStock',
};

/** Brand suffix only when the full title still fits Google's ~70-char display. */
export function fullTitle(t) {
  if (t.includes(BRAND)) return t;
  return t.length + BRAND.length + 3 <= 70 ? `${t} | ${BRAND}` : t;
}

export function truncate(text, max) {
  const s = String(text ?? '').replace(/\s+/g, ' ').trim();
  return s.length <= max ? s : `${s.slice(0, max - 1).trimEnd()}…`;
}

const join = (base, path) => `${base}${path === '/' ? '/' : path}`;
const abs = (base, u) => (!u ? `${base}/og-image.png` : /^https?:/.test(u) ? u : `${base}${u}`);
const formatGel = (n) => `${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })} ₾`;

/* ------------------------------------------------------------ meta */

export function homeMeta() {
  return { ...HOME_META };
}

export function categoryMeta(c) {
  const m = CATEGORY_META[c.slug];
  return {
    title: m?.title ?? `${c.name} — ფასები და მოდელები`,
    description: truncate(m?.description ?? `${c.name}: ${c.description}. იხილეთ მოდელები, ფასები და ტექნიკური მახასიათებლები.`, 165),
  };
}

export function productMeta(p) {
  const head = `${p.brand} ${p.model}`;
  const price = p.price !== null && p.price !== undefined ? `ფასი ${formatGel(p.price)}. ` : 'ფასი მოთხოვნით. ';
  return {
    title: `${p.name} ${p.model} — ფასი`,
    description: truncate(`${head}: ${price}${AVAIL_TEXT[p.availability] ?? ''}. ${p.description}`, 165),
  };
}

export function serviceMeta(s) {
  const title = s.service?.title ?? 'სერვისი და შეკეთება';
  return {
    title: `${title} — ტუმბოების შეკეთება ბათუმში`,
    description: truncate(`${s.service?.text ?? ''} ${s.address}, ${s.phone}`, 165),
  };
}

export function contactMeta(s) {
  return {
    title: `კონტაქტი — ${BRAND}, ${BUSINESS.city}`,
    description: truncate(`დაგვიკავშირდით: ${s.phone}, ${s.email}. მისამართი: ${s.address}. ${s.workingHours}.`, 165),
  };
}

/* ------------------------------------------------------- JSON-LD */

export const storeId = (base) => `${base}/#store`;

/** The shop itself (LocalBusiness → Store). Shown on home, service and contact. */
export function storeLd(s, base) {
  const sameAs = [s.facebookUrl].filter((u) => u && !/^https?:\/\/(www\.)?facebook\.com\/?$/.test(u));
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': storeId(base),
    name: s.companyName || BRAND,
    description: s.companyTagline,
    url: `${base}/`,
    logo: abs(base, s.logoUrl || '/og-image.png'),
    image: abs(base, '/og-image.png'),
    telephone: s.phone,
    email: s.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.address,
      addressLocality: BUSINESS.city,
      addressRegion: BUSINESS.region,
      addressCountry: BUSINESS.country,
    },
    openingHours: BUSINESS.openingHours,
    areaServed: { '@type': 'Country', name: BUSINESS.areaServed },
    currenciesAccepted: 'GEL',
    ...(s.mapUrl ? { hasMap: s.mapUrl } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    // Every phone number on the site; WhatsApp is on the main one.
    contactPoint: [s.phone, s.phone2]
      .filter((p) => p && p.trim())
      .map((p, i) => ({
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: p.trim(),
        areaServed: 'GE',
        availableLanguage: ['ka', 'ru', 'en'],
        ...(i === 0 && s.whatsapp ? { url: `https://wa.me/${s.whatsapp}` } : {}),
      })),
  };
}

export function websiteLd(s, base) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: s.companyName || BRAND,
    url: `${base}/`,
    inLanguage: 'ka',
    publisher: { '@id': storeId(base) },
  };
}

/** items: [{ name, path }] — the last item is the current page. */
export function breadcrumbLd(items, base) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.name, item: join(base, i.path) })),
  };
}

/** Category page: the collection plus the products listed on it. */
export function collectionLd(c, meta, products, base, productPath) {
  const url = join(base, `/category/${c.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: c.name,
    description: meta.description,
    url,
    inLanguage: 'ka',
    isPartOf: { '@id': `${base}/#website` },
    ...(products.length
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: products.length,
            itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: join(base, productPath(p.slug)), name: `${p.name} ${p.model}` })),
          },
        }
      : {}),
  };
}

export function productLd(p, categoryName, base, url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: `${p.name} ${p.model}`,
    model: p.model,
    sku: p.model,
    mpn: p.model,
    brand: { '@type': 'Brand', name: p.brand },
    description: p.description,
    image: p.images.map((i) => abs(base, i.url)),
    ...(categoryName ? { category: categoryName } : {}),
    url,
    additionalProperty: p.specs.map((s) => ({
      '@type': 'PropertyValue',
      name: s.name,
      value: s.value,
      ...(s.unit ? { unitText: s.unit } : {}),
    })),
    // Only real prices: "price on request" products get no Offer at all.
    ...(p.price !== null && p.price !== undefined
      ? {
          offers: {
            '@type': 'Offer',
            price: p.price,
            priceCurrency: 'GEL',
            availability: AVAIL_SCHEMA[p.availability],
            itemCondition: 'https://schema.org/NewCondition',
            url,
            seller: { '@id': storeId(base) },
          },
        }
      : {}),
  };
}
