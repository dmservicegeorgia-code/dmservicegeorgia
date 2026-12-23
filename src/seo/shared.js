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

import { categoryText, formatGel, langPath, nameWithModel, productDescription, productName, productSpecs, realValue, t, tx } from '../i18n/dict.js';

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

/** Home page meta per language. */
export const HOME_META = {
  ka: {
    title: 'წყლის ტუმბოები და ჭაბურღილის ძრავები',
    description:
      'წყლის საქაჩი ტუმბოები, ჭაბურღილის ძრავები, საკისრები და სარწყავი სისტემები. იხილეთ პროდუქციის კატალოგი და ტექნიკური მახასიათებლები.',
  },
  ru: {
    title: 'Водяные насосы и двигатели для скважин в Грузии',
    description:
      'Насосы в Грузии: поверхностные, скважинные, погружные и вертикальные насосы, двигатели для скважин, подшипники и трубы для полива. Каталог с ценами, магазин в Батуми.',
  },
  en: {
    title: 'Water pumps and borehole motors in Georgia',
    description:
      'Water pumps in Georgia: surface, borehole, submersible and vertical pumps, borehole motors, bearings and irrigation pipes. Catalogue with prices, shop in Batumi.',
  },
};

/**
 * Keyword mapping per category slug and language (one main search intent per
 * page). Categories created later in the admin fall back to their name/description.
 */
export const CATEGORY_META = {
  pumps: {
    ka: {
      title: 'წყლის ტუმბოები — ზედაპირული, თვითშემწოვი და ჭაბურღილის',
      description:
        'წყლის საქაჩი ტუმბოები სახლისთვის, აგარაკისთვის და მორწყვისთვის: ზედაპირული, თვითშემწოვი, ცენტრიდანული და ჭაბურღილის ტუმბოები. ფასები და მახასიათებლები.',
    },
    ru: {
      title: 'Водяные насосы — поверхностные и самовсасывающие',
      description:
        'Водяные насосы для дома, дачи и полива: поверхностные, самовсасывающие, центробежные и струйные насосы. Цены и характеристики, магазин в Батуми.',
    },
    en: {
      title: 'Water pumps — surface and self-priming pumps',
      description:
        'Water pumps for homes, cottages and irrigation: surface, self-priming, centrifugal and jet pumps. Prices and specifications, shop in Batumi, Georgia.',
    },
  },
  'vertical-pumps': {
    ka: {
      title: 'ვერტიკალური ტუმბოები — მრავალსაფეხურიანი, მაღალი წნევის',
      description:
        'ვერტიკალური მრავალსაფეხურიანი ტუმბოები წყლის წნევის გასაძლიერებლად, სამრეწველო და სარწყავი სისტემებისთვის. Grundfos, DAB, Pedrollo, Wilo — ფასები და მახასიათებლები.',
    },
    ru: {
      title: 'Вертикальные многоступенчатые насосы',
      description:
        'Вертикальные многоступенчатые насосы для повышения давления, промышленных и оросительных систем. Grundfos, DAB, Pedrollo, Wilo — цены и характеристики.',
    },
    en: {
      title: 'Vertical multistage pumps — high pressure',
      description:
        'Vertical multistage pumps for pressure boosting, industrial and irrigation systems. Grundfos, DAB, Pedrollo, Wilo — prices and specifications.',
    },
  },
  'borehole-motors': {
    ka: {
      title: 'ჭაბურღილის ძრავები — 4" და 6" ჩასაძირი ძრავები',
      description:
        'ჭაბურღილის ტუმბოს ჩასაძირი ძრავები 4" და 6", ერთფაზიანი და სამფაზიანი. Franklin Electric, Pedrollo და სხვა — ფასები, სიმძლავრე და ტექნიკური მონაცემები.',
    },
    ru: {
      title: 'Двигатели для скважин — погружные 4" и 6"',
      description:
        'Погружные двигатели 4" и 6" для скважинных насосов, однофазные и трёхфазные. Franklin Electric, Pedrollo и другие — цены, мощность и характеристики.',
    },
    en: {
      title: 'Borehole motors — 4" and 6" submersible motors',
      description:
        'Submersible 4" and 6" motors for borehole pumps, single- and three-phase. Franklin Electric, Pedrollo and more — prices, power ratings and specifications.',
    },
  },
  bearings: {
    ka: {
      title: 'საკისრები ტუმბოებისა და ელექტროძრავებისთვის',
      description:
        'ბურთულოვანი საკისრები ტუმბოებისა და ელექტროძრავებისთვის: SKF, FAG, NSK. ზომები, დატვირთვა და ფასები ერთ გვერდზე.',
    },
    ru: {
      title: 'Подшипники для насосов и электродвигателей',
      description:
        'Шариковые подшипники SKF, FAG, NSK для насосов и электродвигателей: размеры, грузоподъёмность и цены на одной странице.',
    },
    en: {
      title: 'Bearings for pumps and electric motors',
      description: 'SKF, FAG and NSK ball bearings for pumps and electric motors: dimensions, load ratings and prices on one page.',
    },
  },
  electrical: {
    ka: {
      title: 'ტუმბოს ავტომატიკა და მართვის პანელები',
      description:
        'ტუმბოს მართვის პანელები, წნევის რეგულატორები, სიხშირის გარდამქმნელები, ძრავის დამცავი ავტომატები და ჩასაძირი კაბელი. ფასები და მახასიათებლები.',
    },
    ru: {
      title: 'Автоматика для насосов и панели управления',
      description:
        'Панели управления насосом, регуляторы давления, частотные преобразователи, автоматы защиты двигателя и погружной кабель. Цены и характеристики.',
    },
    en: {
      title: 'Pump controls and control panels',
      description:
        'Pump control panels, pressure controllers, frequency inverters, motor protection breakers and submersible cable. Prices and specifications.',
    },
  },
  'float-switches': {
    ka: {
      title: 'ტივტივები — წყლის დონის რეგულატორები',
      description:
        'ტივტივა წყლის დონის სამართავად რეზერვუარში, ჭაში და დრენაჟის ჭაში: 3–20 მ კაბელით, შევსების და დაცლის რეჟიმი. ფასები და მოდელები.',
    },
    ru: {
      title: 'Поплавковые выключатели — регуляторы уровня воды',
      description:
        'Поплавковые выключатели для резервуаров, колодцев и дренажа: кабель 3–20 м, режимы наполнения и опорожнения. Цены и модели.',
    },
    en: {
      title: 'Float switches — water level controllers',
      description: 'Float switches for tanks, wells and drainage pits: 3–20 m cable, fill and empty modes. Prices and models.',
    },
  },
  'irrigation-pipes': {
    ka: {
      title: 'სარწყავი მილები — წვეთოვანი და პოლიეთილენის მილები',
      description:
        'სარწყავი მილები ბაღისა და ფერმისთვის: წვეთოვანი მილი 16 მმ, PE მილები 32–50 მმ და ბრტყელი სარწყავი შლანგი. ფასი მეტრზე.',
    },
    ru: {
      title: 'Трубы для полива — капельные и полиэтиленовые',
      description:
        'Трубы для полива сада и фермы: капельная трубка 16 мм, ПЭ трубы 32–50 мм и плоский поливочный шланг. Цена за метр.',
    },
    en: {
      title: 'Irrigation pipes — drip and polyethylene pipes',
      description: 'Irrigation pipes for gardens and farms: 16 mm drip pipe, 32–50 mm PE pipes and lay-flat hose. Price per metre.',
    },
  },
  misc: {
    ka: {
      title: 'ჰიდროფორები, წნევის რელე და ტუმბოს აქსესუარები',
      description:
        'ჰიდროფორის ავზები 24–100 ლ, წნევის რელე, მანომეტრები და ფიტინგები ტუმბოს სისტემის ასაწყობად. ფასები და მახასიათებლები.',
    },
    ru: {
      title: 'Гидроаккумуляторы, реле давления и комплектующие',
      description:
        'Гидроаккумуляторы 24–100 л, реле давления, манометры и фитинги для сборки насосной системы. Цены и характеристики.',
    },
    en: {
      title: 'Pressure tanks, pressure switches and pump accessories',
      description: 'Pressure tanks from 24 to 100 L, pressure switches, gauges and fittings for building a pump system. Prices and specifications.',
    },
  },
};

const CITY = { ka: 'ბათუმი', ru: 'Батуми', en: 'Batumi' };
const REGION = { ka: 'აჭარა', ru: 'Аджария', en: 'Adjara' };
const COUNTRY_NAME = { ka: 'საქართველო', ru: 'Грузия', en: 'Georgia' };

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

/* ------------------------------------------------------------ meta */

export function homeMeta(lang = 'ka') {
  return { ...(HOME_META[lang] ?? HOME_META.ka) };
}

export function categoryMeta(c, lang = 'ka') {
  const m = CATEGORY_META[c.slug]?.[lang];
  const { name, description } = categoryText(c, lang);
  const fallback = {
    ka: { title: `${name} — ფასები და მოდელები`, text: `${name}: ${description}. იხილეთ მოდელები, ფასები და ტექნიკური მახასიათებლები.` },
    ru: { title: `${name} — цены и модели`, text: `${name}: ${description}. Модели, цены и технические характеристики.` },
    en: { title: `${name} — prices and models`, text: `${name}: ${description}. Models, prices and technical specifications.` },
  }[lang];
  return {
    title: m?.title ?? fallback.title,
    description: truncate(m?.description ?? fallback.text, 165),
  };
}

const PRICE_WORD = { ka: 'ფასი', ru: 'цена', en: 'price' };

export function productMeta(p, lang = 'ka', categorySlug) {
  const name = productName(p, lang, categorySlug);
  if (lang === 'ka') {
    const price = p.price !== null && p.price !== undefined ? `ფასი ${formatGel(p.price)}. ` : 'ფასი მოთხოვნით. ';
    return {
      title: `${p.name} ${p.model} — ფასი`,
      description: truncate(`${p.brand} ${p.model}: ${price}${t('ka', p.availability)}. ${p.description}`, 165),
    };
  }
  return {
    title: `${nameWithModel(name, p)} — ${PRICE_WORD[lang]}`,
    description: truncate(productDescription(p, lang, categorySlug), 165),
  };
}

const SERVICE_SUFFIX = { ka: 'ტუმბოების შეკეთება ბათუმში', ru: 'ремонт насосов в Батуми', en: 'pump repair in Batumi' };

export function serviceMeta(s, lang = 'ka') {
  const title = tx(s.service?.title ?? 'სერვისი და შეკეთება', lang);
  return {
    title: `${title} — ${SERVICE_SUFFIX[lang]}`,
    description: truncate(`${tx(s.service?.text ?? '', lang)} ${tx(s.address, lang)}, ${s.phone}`, 165),
  };
}

export function contactMeta(s, lang = 'ka') {
  const head = { ka: 'დაგვიკავშირდით', ru: 'Свяжитесь с нами', en: 'Contact us' }[lang];
  const addr = { ka: 'მისამართი', ru: 'Адрес', en: 'Address' }[lang];
  return {
    title: `${t(lang, 'contact')} — ${BRAND}, ${CITY[lang]}`,
    description: truncate(`${head}: ${s.phone}, ${s.email}. ${addr}: ${tx(s.address, lang)}. ${tx(s.workingHours, lang)}.`, 165),
  };
}

/* ------------------------------------------------------- JSON-LD */

export const storeId = (base) => `${base}/#store`;

/** The shop itself (LocalBusiness → Store, a kind of Organization). Shown on home, service and contact. */
export function storeLd(s, base, lang = 'ka') {
  const sameAs = [s.facebookUrl].filter((u) => u && !/^https?:\/\/(www\.)?facebook\.com\/?$/.test(u));
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': storeId(base),
    name: s.companyName || BRAND,
    description: tx(s.companyTagline, lang),
    url: join(base, langPath(lang, '/')),
    logo: abs(base, s.logoUrl || '/og-image.png'),
    image: abs(base, '/og-image.png'),
    telephone: s.phone,
    email: s.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: tx(s.address, lang),
      addressLocality: CITY[lang],
      addressRegion: REGION[lang],
      addressCountry: BUSINESS.country,
    },
    openingHours: BUSINESS.openingHours,
    areaServed: { '@type': 'Country', name: COUNTRY_NAME[lang] },
    currenciesAccepted: 'GEL',
    knowsLanguage: ['ka', 'ru', 'en'],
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

export function websiteLd(s, base, lang = 'ka') {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: s.companyName || BRAND,
    url: join(base, langPath(lang, '/')),
    inLanguage: lang,
    publisher: { '@id': storeId(base) },
  };
}

/** items: [{ name, path }] — the last item is the current page; paths already localized. */
export function breadcrumbLd(items, base) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.name, item: join(base, i.path) })),
  };
}

/** Category page: the collection plus the products listed on it. */
export function collectionLd(c, meta, products, base, productPath, lang = 'ka') {
  const url = join(base, langPath(lang, `/category/${c.slug}`));
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: categoryText(c, lang).name,
    description: meta.description,
    url,
    inLanguage: lang,
    isPartOf: { '@id': `${base}/#website` },
    ...(products.length
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: products.length,
            itemListElement: products.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: join(base, langPath(lang, productPath(p.slug))),
              name: nameWithModel(productName(p, lang, c.slug), p),
            })),
          },
        }
      : {}),
  };
}

export function productLd(p, categoryName, base, url, lang = 'ka', categorySlug) {
  const name = productName(p, lang, categorySlug);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: nameWithModel(name, p),
    ...(realValue(p.model) ? { model: p.model, sku: p.model, mpn: p.model } : {}),
    ...(realValue(p.brand) ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
    description: productDescription(p, lang, categorySlug),
    image: p.images.map((i) => abs(base, i.url)),
    ...(categoryName ? { category: categoryName } : {}),
    url,
    additionalProperty: productSpecs(p.specs, lang).map((s) => ({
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
            areaServed: { '@type': 'Country', name: COUNTRY_NAME[lang] },
          },
        }
      : {}),
  };
}
