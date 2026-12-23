// Site languages: Georgian (default, no URL prefix), Russian (/ru) and English (/en).
//
// Plain JavaScript on purpose: the React app AND scripts/prerender.mjs import
// it, so the static HTML Google reads and the live page use the same words.
//
// Content entered in the admin is Georgian. Russian and English versions come
// from these tables:
//   - fixed interface text (UI);
//   - categories by slug (CATEGORY_I18N);
//   - admin texts (address, hours, service page) by their exact Georgian
//     wording (TEXT_I18N): if the owner edits a text, the translation no
//     longer matches and the Georgian text is shown until a translation for
//     the new wording is added here;
//   - product names, spec names, units and values by phrase (product*() below).
//     Products added later get an automatic name from their category + brand.

export const LANGS = ['ka', 'ru', 'en'];
export const DEFAULT_LANG = 'ka';
export const OG_LOCALE = { ka: 'ka_GE', ru: 'ru_RU', en: 'en_US' };
export const LANG_NAME = { ka: 'ქართული', ru: 'Русский', en: 'English' };
export const LANG_LABEL = { ka: 'GE', ru: 'RU', en: 'EN' };

/* ------------------------------------------------------------ paths */

/** '/contact' → '/ru/contact'; '/' → '/ru'. Georgian has no prefix. */
export function langPath(lang, path) {
  if (lang === DEFAULT_LANG) return path || '/';
  return path === '/' || !path ? `/${lang}` : `/${lang}${path}`;
}

/** '/ru/contact' → { lang: 'ru', path: '/contact' }. */
export function splitLang(pathname) {
  const m = pathname.match(/^\/(ru|en)(?=\/|$)(.*)$/);
  return m ? { lang: m[1], path: m[2] || '/' } : { lang: DEFAULT_LANG, path: pathname || '/' };
}

/* --------------------------------------------------------------- UI */

export const UI = {
  ka: {
    products: 'პროდუქცია',
    allProducts: 'ყველა პროდუქცია',
    all: 'ყველა',
    service: 'სერვისი და შეკეთება',
    contact: 'კონტაქტი',
    home: 'მთავარი',
    mainMenu: 'მთავარი მენიუ',
    mobileMenu: 'მობილური მენიუ',
    openMenu: 'მენიუს გახსნა',
    closeMenu: 'მენიუს დახურვა',
    skipToContent: 'მთავარ შინაარსზე გადასვლა',
    categories: 'კატეგორიები',
    search: 'ძებნა',
    searchPlaceholder: 'ძებნა…',
    searchFor: 'ძებნა: „{q}“',
    clearSearch: 'ძებნის გასუფთავება',
    sort: 'სორტირება',
    sort_newest: 'ახალი დამატებული',
    sort_oldest: 'ძველი დამატებული',
    sort_name_asc: 'სახელი (ა–ჰ)',
    sort_price_asc: 'ფასი: ზრდადი',
    sort_price_desc: 'ფასი: კლებადი',
    loadFailed: 'მონაცემები ვერ ჩაიტვირთა',
    retry: 'თავიდან ცდა',
    noResults: 'პროდუქტი ვერ მოიძებნა',
    noResultsText: 'სცადეთ სხვა სიტყვა ან დაგვიკავშირდით — მოვიძიებთ შეკვეთით.',
    model: 'მოდელი',
    brand: 'მწარმოებელი',
    price: 'ფასი',
    priceOnRequest: 'ფასი მოთხოვნით',
    vatIncluded: 'დღგ-ს ჩათვლით',
    in_stock: 'მარაგშია',
    on_order: 'შეკვეთით',
    out_of_stock: 'ამოიწურა',
    orderWhatsapp: 'შეკვეთა WhatsApp-ით',
    call: 'დარეკვა',
    phone: 'ტელეფონი',
    warranty: 'ოფიციალური გარანტია',
    delivery: 'მიწოდება საქართველოში',
    original: 'ორიგინალი პროდუქცია',
    consultation: 'უფასო კონსულტაცია',
    description: 'აღწერა',
    specs: 'ტექნიკური მახასიათებლები',
    ratedSpecs: 'ნომინალური პარამეტრები',
    related: 'მსგავსი პროდუქცია',
    relatedEyebrow: 'მსგავსი',
    productLoadFailed: 'პროდუქტი ვერ ჩაიტვირთა',
    product: 'პროდუქტი',
    notFound: 'გვერდი ვერ მოიძებნა',
    notFoundText: 'შესაძლოა პროდუქტი წაიშალა ან ბმული არასწორია.',
    loading: 'იტვირთება',
    breadcrumb: 'ნავიგაციის ბილიკი',
    pages: 'გვერდები',
    prevPage: 'წინა გვერდი',
    nextPage: 'შემდეგი გვერდი',
    enlargeImage: 'სურათის გადიდება',
    prevImage: 'წინა სურათი',
    nextImage: 'შემდეგი სურათი',
    images: 'სურათები',
    image: 'სურათი',
    close: 'დახურვა',
    serviceBadge: 'სერვისი',
    whatWeDo: 'რას ვაკეთებთ',
    contactUs: 'დაგვიკავშირდით',
    contactUsText: 'დაგვირეკეთ ან მოგვწერეთ WhatsApp-ზე: გეტყვით ფასს და ვადას.',
    writeUs: 'მოგვწერეთ',
    writeUsWhatsapp: 'მოგვწერეთ WhatsApp-ში',
    language: 'ენა',
    waHello: 'გამარჯობა, მაინტერესებს თქვენი პროდუქცია.',
    waService: 'გამარჯობა, მაინტერესებს შეკეთება / სერვისი.',
    waContact: 'გამარჯობა, მაქვს შეკითხვა.',
    waProduct: 'გამარჯობა, მაინტერესებს აღნიშნული პროდუქტი: {name}, მოდელი: {model}. გთხოვთ მომაწოდოთ დამატებითი ინფორმაცია. {url}',
  },
  ru: {
    products: 'Каталог',
    allProducts: 'Все товары',
    all: 'Все',
    service: 'Сервис и ремонт',
    contact: 'Контакты',
    home: 'Главная',
    mainMenu: 'Главное меню',
    mobileMenu: 'Мобильное меню',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    skipToContent: 'Перейти к содержимому',
    categories: 'Категории',
    search: 'Поиск',
    searchPlaceholder: 'Поиск…',
    searchFor: 'Поиск: «{q}»',
    clearSearch: 'Очистить поиск',
    sort: 'Сортировка',
    sort_newest: 'Сначала новые',
    sort_oldest: 'Сначала старые',
    sort_name_asc: 'По названию',
    sort_price_asc: 'Цена: по возрастанию',
    sort_price_desc: 'Цена: по убыванию',
    loadFailed: 'Не удалось загрузить данные',
    retry: 'Повторить',
    noResults: 'Товары не найдены',
    noResultsText: 'Попробуйте другой запрос или свяжитесь с нами — найдём товар под заказ.',
    model: 'Модель',
    brand: 'Производитель',
    price: 'Цена',
    priceOnRequest: 'Цена по запросу',
    vatIncluded: 'с НДС',
    in_stock: 'В наличии',
    on_order: 'Под заказ',
    out_of_stock: 'Нет в наличии',
    orderWhatsapp: 'Заказать в WhatsApp',
    call: 'Позвонить',
    phone: 'Телефон',
    warranty: 'Официальная гарантия',
    delivery: 'Доставка по Грузии',
    original: 'Оригинальная продукция',
    consultation: 'Бесплатная консультация',
    description: 'Описание',
    specs: 'Технические характеристики',
    ratedSpecs: 'Номинальные параметры',
    related: 'Похожие товары',
    relatedEyebrow: 'Похожие',
    productLoadFailed: 'Не удалось загрузить товар',
    product: 'Товар',
    notFound: 'Страница не найдена',
    notFoundText: 'Возможно, товар удалён или ссылка неверна.',
    loading: 'Загрузка',
    breadcrumb: 'Навигационная цепочка',
    pages: 'Страницы',
    prevPage: 'Предыдущая страница',
    nextPage: 'Следующая страница',
    enlargeImage: 'Увеличить изображение',
    prevImage: 'Предыдущее изображение',
    nextImage: 'Следующее изображение',
    images: 'Изображения',
    image: 'Изображение',
    close: 'Закрыть',
    serviceBadge: 'Сервис',
    whatWeDo: 'Что мы делаем',
    contactUs: 'Свяжитесь с нами',
    contactUsText: 'Позвоните или напишите в WhatsApp: назовём цену и срок.',
    writeUs: 'Написать',
    writeUsWhatsapp: 'Написать в WhatsApp',
    language: 'Язык',
    waHello: 'Здравствуйте, меня интересует ваша продукция.',
    waService: 'Здравствуйте, меня интересует ремонт / сервис.',
    waContact: 'Здравствуйте, у меня вопрос.',
    waProduct: 'Здравствуйте, меня интересует товар: {name}, модель: {model}. Пожалуйста, пришлите подробную информацию. {url}',
  },
  en: {
    products: 'Products',
    allProducts: 'All products',
    all: 'All',
    service: 'Service & repair',
    contact: 'Contact',
    home: 'Home',
    mainMenu: 'Main menu',
    mobileMenu: 'Mobile menu',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    skipToContent: 'Skip to content',
    categories: 'Categories',
    search: 'Search',
    searchPlaceholder: 'Search…',
    searchFor: 'Search: “{q}”',
    clearSearch: 'Clear search',
    sort: 'Sort',
    sort_newest: 'Newest first',
    sort_oldest: 'Oldest first',
    sort_name_asc: 'Name',
    sort_price_asc: 'Price: low to high',
    sort_price_desc: 'Price: high to low',
    loadFailed: 'Could not load data',
    retry: 'Try again',
    noResults: 'No products found',
    noResultsText: 'Try another search or contact us — we can source it to order.',
    model: 'Model',
    brand: 'Brand',
    price: 'Price',
    priceOnRequest: 'Price on request',
    vatIncluded: 'VAT included',
    in_stock: 'In stock',
    on_order: 'To order',
    out_of_stock: 'Out of stock',
    orderWhatsapp: 'Order via WhatsApp',
    call: 'Call',
    phone: 'Phone',
    warranty: 'Official warranty',
    delivery: 'Delivery across Georgia',
    original: 'Genuine products',
    consultation: 'Free consultation',
    description: 'Description',
    specs: 'Technical specifications',
    ratedSpecs: 'Rated parameters',
    related: 'Similar products',
    relatedEyebrow: 'Similar',
    productLoadFailed: 'Could not load the product',
    product: 'Product',
    notFound: 'Page not found',
    notFoundText: 'The product may have been removed or the link is wrong.',
    loading: 'Loading',
    breadcrumb: 'Breadcrumb',
    pages: 'Pages',
    prevPage: 'Previous page',
    nextPage: 'Next page',
    enlargeImage: 'Enlarge image',
    prevImage: 'Previous image',
    nextImage: 'Next image',
    images: 'Images',
    image: 'Image',
    close: 'Close',
    serviceBadge: 'Service',
    whatWeDo: 'What we do',
    contactUs: 'Contact us',
    contactUsText: 'Call us or message us on WhatsApp: we will tell you the price and the time needed.',
    writeUs: 'Message us',
    writeUsWhatsapp: 'Message us on WhatsApp',
    language: 'Language',
    waHello: 'Hello, I am interested in your products.',
    waService: 'Hello, I am interested in repair / service.',
    waContact: 'Hello, I have a question.',
    waProduct: 'Hello, I am interested in this product: {name}, model: {model}. Please send me more information. {url}',
  },
};

/** UI text; {placeholders} are filled from vars. Falls back to Georgian. */
export function t(lang, key, vars) {
  let s = UI[lang]?.[key] ?? UI.ka[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

/* ------------------------------------------------------- categories */

export const CATEGORY_I18N = {
  pumps: {
    ru: { name: 'Насосы', description: 'Поверхностные центробежные, самовсасывающие и бытовые насосы', noun: 'Насос' },
    en: { name: 'Pumps', description: 'Surface centrifugal, self-priming and domestic water pumps', noun: 'Pump' },
  },
  'vertical-pumps': {
    ru: { name: 'Вертикальные насосы', description: 'Вертикальные многоступенчатые насосы высокого давления', noun: 'Вертикальный насос' },
    en: { name: 'Vertical pumps', description: 'Vertical multistage high-pressure pumps', noun: 'Vertical pump' },
  },
  'borehole-motors': {
    ru: { name: 'Двигатели для скважин', description: 'Погружные двигатели 4" и 6" для скважинных насосов', noun: 'Погружной двигатель' },
    en: { name: 'Borehole motors', description: 'Submersible 4" and 6" motors for borehole pumps', noun: 'Borehole motor' },
  },
  bearings: {
    ru: { name: 'Подшипники', description: 'Шариковые и роликовые подшипники для насосов и электродвигателей', noun: 'Подшипник' },
    en: { name: 'Bearings', description: 'Ball and roller bearings for pumps and electric motors', noun: 'Bearing' },
  },
  electrical: {
    ru: { name: 'Электрооборудование', description: 'Панели управления, кабели и автоматика защиты', noun: 'Электрооборудование' },
    en: { name: 'Electrical equipment', description: 'Control panels, cables and protection devices', noun: 'Electrical equipment' },
  },
  'float-switches': {
    ru: { name: 'Поплавковые выключатели', description: 'Регуляторы уровня для резервуаров и колодцев', noun: 'Поплавковый выключатель' },
    en: { name: 'Float switches', description: 'Level controllers for tanks and wells', noun: 'Float switch' },
  },
  'irrigation-pipes': {
    ru: { name: 'Трубы для полива', description: 'Капельные и полиэтиленовые трубы для систем полива', noun: 'Труба для полива' },
    en: { name: 'Irrigation pipes', description: 'Drip and polyethylene pipes for irrigation systems', noun: 'Irrigation pipe' },
  },
  misc: {
    ru: { name: 'Разное', description: 'Гидроаккумуляторы, манометры и комплектующие', noun: '' },
    en: { name: 'Accessories', description: 'Pressure tanks, gauges and fittings', noun: '' },
  },
};

/** Category name/description in a language (Georgian for categories added later without a translation). */
export function categoryText(c, lang) {
  const tr = lang === 'ka' ? null : CATEGORY_I18N[c.slug]?.[lang];
  return { name: tr?.name ?? c.name, description: tr?.description ?? c.description ?? '' };
}

/* ------------------------------------------------- admin-set texts */

export const TEXT_I18N = {
  'ბათუმი, ბაგრატიონის ქ. N141': { ru: 'Батуми, ул. Багратиони, 141', en: '141 Bagrationi St, Batumi' },
  'ორშ–შაბ: 09:00 – 19:00': { ru: 'Пн–Сб: 09:00 – 19:00', en: 'Mon–Sat: 09:00 – 19:00' },
  'ტუმბოები და სამრეწველო აღჭურვილობა': { ru: 'Насосы и промышленное оборудование', en: 'Pumps and industrial equipment' },
  'სერვისი და შეკეთება': { ru: 'Сервис и ремонт', en: 'Service & repair' },
  'ვაკეთებთ ტუმბოების, ჭაბურღილის ძრავების და ელექტრო აღჭურვილობის დიაგნოსტიკას და შეკეთებას. დაგვირეკეთ ან მოგვწერეთ WhatsApp-ზე და გეტყვით ფასს და ვადას.': {
    ru: 'Выполняем диагностику и ремонт насосов, скважинных двигателей и электрооборудования. Позвоните или напишите в WhatsApp — назовём цену и срок.',
    en: 'We diagnose and repair pumps, borehole motors and electrical equipment. Call us or message us on WhatsApp and we will tell you the price and the time needed.',
  },
  'ტუმბოების დიაგნოსტიკა და შეკეთება': { ru: 'Диагностика и ремонт насосов', en: 'Pump diagnostics and repair' },
  'ჭაბურღილის ძრავების გადახვევა და შეკეთება': { ru: 'Перемотка и ремонт скважинных двигателей', en: 'Borehole motor rewinding and repair' },
  'საკისრების და სალნიკების შეცვლა': { ru: 'Замена подшипников и сальников', en: 'Bearing and seal replacement' },
  'მართვის პანელების და ავტომატიკის შეკეთება': { ru: 'Ремонт панелей управления и автоматики', en: 'Control panel and automation repair' },
  'ტუმბოს მონტაჟი და გამართვა': { ru: 'Монтаж и наладка насосов', en: 'Pump installation and commissioning' },
  'ადგილზე გამოძახება': { ru: 'Выезд мастера на объект', en: 'On-site call-outs' },
};

/** Translation of an admin-entered Georgian text, or the text itself. */
export function tx(text, lang) {
  if (lang === 'ka' || !text) return text ?? '';
  return TEXT_I18N[String(text).trim()]?.[lang] ?? text;
}

/** True when the text would still show Georgian letters. */
export const hasGeorgian = (s) => /[Ⴀ-ჿᲐ-Ჿ]/.test(String(s ?? ''));

/* ---------------------------------------------------------- products */

// Product-type phrases (the product name without the brand). Patterns are
// anchored; $1… are kept from the Georgian name (sizes, lengths).
const NAME_RULES = [
  [/^ვერტიკალური მრავალსაფეხურიანი ტუმბო$/, 'Вертикальный многоступенчатый насос', 'Vertical multistage pump'],
  [/^ჰორიზონტალური მრავალსაფეხურიანი ტუმბო$/, 'Горизонтальный многоступенчатый насос', 'Horizontal multistage pump'],
  [/^ჩასაძირი ძრავა ([\d.,]+")$/, 'Погружной двигатель $1', 'Submersible motor $1'],
  [/^ჭაბურღილის ტუმბო$/, 'Скважинный насос', 'Borehole pump'],
  [/^ტუმბოს მართვის პანელი$/, 'Панель управления насосом', 'Pump control panel'],
  [/^სამფაზიანი მართვის პანელი$/, 'Трёхфазная панель управления', 'Three-phase control panel'],
  [/^ელექტრონული წნევის რეგულატორი$/, 'Электронный регулятор давления', 'Electronic pressure controller'],
  [/^ძრავის დამცავი ავტომატი$/, 'Автомат защиты двигателя', 'Motor protection circuit breaker'],
  [/^ჩასაძირი კაბელი$/, 'Погружной кабель', 'Submersible cable'],
  [/^სიხშირის გარდამქმნელი$/, 'Частотный преобразователь', 'Frequency inverter'],
  [/^დონის ტივტივა ([\d.,]+) მ კაბელით$/, 'Поплавковый выключатель уровня, кабель $1 м', 'Float level switch, $1 m cable'],
  [/^წვეთოვანი სარწყავი მილი ([\d.,]+) მმ$/, 'Капельная трубка для полива $1 мм', 'Drip irrigation pipe $1 mm'],
  [/^პოლიეთილენის მილი ([\d.,]+) მმ$/, 'Полиэтиленовая труба $1 мм', 'Polyethylene pipe $1 mm'],
  [/^ბრტყელი სარწყავი შლანგი (\S+)$/, 'Плоский поливочный шланг $1', 'Lay-flat irrigation hose $1'],
  [/^ჰიდროფორის ავზი ([\d.,]+) ლ$/, 'Гидроаккумулятор $1 л', 'Pressure tank $1 L'],
  [/^წნევის რელე$/, 'Реле давления', 'Pressure switch'],
  [/^მანომეტრი ([\d.,]+\s*[–-]\s*[\d.,]+) ბარი$/, 'Манометр $1 бар', 'Pressure gauge $1 bar'],
  [/^ხუთგზიანი ფიტინგი ჰიდროფორისთვის$/, 'Пятиходовой фитинг для гидроаккумулятора', '5-way fitting for pressure tanks'],
  [/^ცენტრიდანული მონობლოკ ტუმბო$/, 'Центробежный моноблочный насос', 'Centrifugal monobloc pump'],
  [/^საყოფაცხოვრებო ჭავლური ტუმბო$/, 'Бытовой струйный насос', 'Domestic jet pump'],
  [/^ცენტრიდანული ტუმბო$/, 'Центробежный насос', 'Centrifugal pump'],
  [/^ცენტრიდანული ტუმბო თუჯის კორპუსით$/, 'Центробежный насос с чугунным корпусом', 'Centrifugal pump with cast-iron body'],
  [/^თვითშემწოვი ჭავლური ტუმბო$/, 'Самовсасывающий струйный насос', 'Self-priming jet pump'],
  [/^ზედაპირული ვორტექსული ტუმბო$/, 'Поверхностный вихревой насос', 'Surface vortex pump'],
  [/^თვითშემწოვი ტუმბო ჩაშენებული ავტომატიკით$/, 'Самовсасывающий насос со встроенной автоматикой', 'Self-priming pump with built-in controller'],
  [/^ბურთულოვანი საკისარი$/, 'Шариковый подшипник', 'Ball bearing'],
  [/^საკისარი$/, 'Подшипник', 'Bearing'],
  [/^საკისრები$/, 'Подшипники', 'Bearings'],
  [/^ზამბარიანი სალნიკი$/, 'Пружинный сальник', 'Spring mechanical seal'],
  [/^ზამბარიანი სალნიკები$/, 'Пружинные сальники', 'Spring mechanical seals'],
  [/^წყლის უკუსარქველი$/, 'Обратный клапан для воды', 'Water check valve'],
  [/^უკუსარქველი$/, 'Обратный клапан', 'Check valve'],
  [/^ნიპელი$/, 'Ниппель', 'Pipe nipple'],
];

/** Brand/model typed as a placeholder ("#", "-") counts as empty. */
export const realValue = (v) => (/[\p{L}\p{N}]/u.test(String(v ?? '')) ? String(v).trim() : '');

/** "Name model" without a placeholder model. */
export const nameWithModel = (name, p) => [name, realValue(p.model)].filter(Boolean).join(' ');

/**
 * Product name in a language (without the model, like the Georgian name).
 * Known phrases are translated; a name with no known translation is shown as
 * written in the admin (Georgian), as the owner asked.
 */
export function productName(p, lang, categorySlug) {
  if (lang === 'ka') return p.name;
  const brand = realValue(p.brand);
  let phrase = String(p.name ?? '').trim();
  let withBrand = false;
  if (brand && phrase.toLowerCase().endsWith(brand.toLowerCase())) {
    phrase = phrase.slice(0, -brand.length).trim();
    withBrand = true;
  }
  const idx = lang === 'ru' ? 1 : 2;
  for (const rule of NAME_RULES) {
    if (rule[0].test(phrase)) return `${phrase.replace(rule[0], rule[idx])}${withBrand ? ` ${brand}` : ''}`;
  }
  // No translation known: keep the name exactly as the owner wrote it (Georgian).
  return p.name;
}

const SPEC_NAMES = {
  'ნომინალური სიმძლავრე': ['Номинальная мощность', 'Rated power'],
  'ნომინალური ძაბვა': ['Номинальное напряжение', 'Rated voltage'],
  'ნომინალური დენი': ['Номинальный ток', 'Rated current'],
  'ბრუნვის სიჩქარე': ['Частота вращения', 'Speed'],
  'სიხშირე': ['Частота', 'Frequency'],
  'მაქს. წარმადობა': ['Макс. производительность', 'Max. flow rate'],
  'მაქს. დაწნევა': ['Макс. напор', 'Max. head'],
  'საფეხურების რაოდენობა': ['Количество ступеней', 'Number of stages'],
  'შემავალი / გამავალი დიამეტრი': ['Диаметр входа / выхода', 'Inlet / outlet diameter'],
  'სამუშაო ნაწილების მასალა': ['Материал рабочих частей', 'Material of wetted parts'],
  'ძრავის დიამეტრი': ['Диаметр двигателя', 'Motor diameter'],
  'მიერთების სტანდარტი': ['Стандарт присоединения', 'Connection standard'],
  'დაცვის კლასი': ['Класс защиты', 'Protection class'],
  'ჩაძირვის მაქს. სიღრმე': ['Макс. глубина погружения', 'Max. immersion depth'],
  'იზოლაციის კლასი': ['Класс изоляции', 'Insulation class'],
  'გამავალი დიამეტრი': ['Диаметр выхода', 'Outlet diameter'],
  'ქვიშის დასაშვები შემცველობა': ['Допустимое содержание песка', 'Max. sand content'],
  'მაქს. დენი': ['Макс. ток', 'Max. current'],
  'დაცვა': ['Защита', 'Protection'],
  'გაშვების ტიპი': ['Тип пуска', 'Starting method'],
  'ჩართვის წნევა': ['Давление включения', 'Cut-in pressure'],
  'მიერთება': ['Присоединение', 'Connection'],
  'რეგულირების დიაპაზონი': ['Диапазон регулировки', 'Adjustment range'],
  'პოლუსები': ['Число полюсов', 'Poles'],
  'მონტაჟი': ['Монтаж', 'Mounting'],
  'კვეთი': ['Сечение', 'Cross-section'],
  'გარსი': ['Оболочка', 'Sheath'],
  'ფასი მითითებულია': ['Цена указана', 'Price given'],
  'გამავალი სიხშირე': ['Выходная частота', 'Output frequency'],
  'მართვა': ['Управление', 'Control'],
  'კაბელის სიგრძე': ['Длина кабеля', 'Cable length'],
  'კორპუსის მასალა': ['Материал корпуса', 'Body material'],
  'სამუშაო ტემპერატურა': ['Рабочая температура', 'Operating temperature'],
  'დიამეტრი': ['Диаметр', 'Diameter'],
  'სამუშაო წნევა': ['Рабочее давление', 'Working pressure'],
  'ხვიის სიგრძე': ['Длина бухты', 'Coil length'],
  'მასალა': ['Материал', 'Material'],
  'შენიშვნა': ['Примечание', 'Note'],
  'მოცულობა': ['Объём', 'Volume'],
  'მაქს. წნევა': ['Макс. давление', 'Max. pressure'],
  'მემბრანა': ['Мембрана', 'Membrane'],
  'დიაპაზონი': ['Диапазон', 'Range'],
  'ფაზა': ['Фазность', 'Phase'],
  'წყლის მაქს. ტემპერატურა': ['Макс. температура воды', 'Max. water temperature'],
  'შიდა დიამეტრი (d)': ['Внутренний диаметр (d)', 'Bore diameter (d)'],
  'გარე დიამეტრი (D)': ['Наружный диаметр (D)', 'Outside diameter (D)'],
  'სიგანე (B)': ['Ширина (B)', 'Width (B)'],
  'დინამიკური დატვირთვა (C)': ['Динамическая грузоподъёмность (C)', 'Dynamic load rating (C)'],
  'მაქს. ბრუნვის სიჩქარე': ['Макс. частота вращения', 'Max. speed'],
  'დაცვის ტიპი': ['Тип уплотнения', 'Seal type'],
};

const SPEC_VALUES = {
  'მშრალი სვლა, გადატვირთვა': ['сухой ход, перегрузка', 'dry running, overload'],
  'პირდაპირი (DOL)': ['прямой (DOL)', 'direct-on-line (DOL)'],
  'DIN რელსი': ['DIN-рейка', 'DIN rail'],
  'წყალგაუმტარი EPR': ['водонепроницаемая EPR', 'waterproof EPR'],
  '1 მეტრზე': ['за 1 метр', 'per metre'],
  'მუდმივი წნევა (PID)': ['постоянное давление (PID)', 'constant pressure (PID)'],
  'პოლიპროპილენი': ['полипропилен', 'polypropylene'],
  'წვეთამებს შორის 20 სმ': ['шаг капельниц 20 см', 'emitter spacing 20 cm'],
  'წვეთამებს შორის 30 სმ': ['шаг капельниц 30 см', 'emitter spacing 30 cm'],
  'დასაკეცი': ['складной', 'collapsible'],
  'EPDM, შეცვლადი': ['EPDM, сменная', 'EPDM, replaceable'],
  'ვერტიკალური': ['вертикальный', 'vertical'],
  '1/4" რადიალური': ['1/4" радиальное', '1/4" radial'],
  'სპილენძი': ['медь', 'copper'],
  'სამფაზიანი': ['трёхфазный', 'three-phase'],
  'ერთფაზიანი': ['однофазный', 'single-phase'],
  'რეზინის ჩობალი': ['резиновое уплотнение (2RS)', 'rubber seal (2RS)'],
  'ლითონის ფარი': ['металлический пыльник (ZZ)', 'metal shield (ZZ)'],
};

const UNITS = {
  'მ³/სთ': ['м³/ч', 'm³/h'],
  'მ': ['м', 'm'],
  'მმ': ['мм', 'mm'],
  'მმ²': ['мм²', 'mm²'],
  'სმ': ['см', 'cm'],
  'ლ/წთ': ['л/мин', 'l/min'],
  'გ/მ³': ['г/м³', 'g/m³'],
  'ბარი': ['бар', 'bar'],
  'ლ': ['л', 'L'],
  'კგ': ['кг', 'kg'],
  'წთ': ['мин', 'min'],
};

/**
 * Specs in a language. A row whose name or value has no translation is left
 * out on the RU/EN page rather than shown half in Georgian.
 */
export function productSpecs(specs, lang) {
  if (lang === 'ka') return specs;
  const i = lang === 'ru' ? 0 : 1;
  const out = [];
  for (const s of specs ?? []) {
    const name = SPEC_NAMES[s.name]?.[i] ?? (hasGeorgian(s.name) ? null : s.name);
    const value = SPEC_VALUES[s.value]?.[i] ?? (hasGeorgian(s.value) ? null : s.value);
    const unit = s.unit ? (UNITS[s.unit]?.[i] ?? (hasGeorgian(s.unit) ? null : s.unit)) : s.unit;
    if (name && value && unit !== null) out.push({ ...s, name, value, unit });
  }
  return out;
}

/**
 * RU/EN product description, written from the product's real data (the
 * Georgian free-text description is not machine-translated).
 */
export function productDescription(p, lang, categorySlug) {
  if (lang === 'ka') return p.description;
  const name = productName(p, lang, categorySlug);
  const brand = realValue(p.brand);
  const brandInName = brand && name.toLowerCase().includes(brand.toLowerCase());
  const head = `${nameWithModel(name, p)}${brand && !brandInName ? ` (${brand})` : ''}.`;
  const cat = CATEGORY_I18N[categorySlug]?.[lang]?.name;
  const price = p.price !== null && p.price !== undefined ? formatGel(p.price) : null;
  const avail = t(lang, p.availability);
  if (lang === 'ru') {
    return [
      head,
      price ? `Цена ${price} с НДС.` : 'Цена по запросу.',
      `${avail}.`,
      'Магазин в Батуми, доставка по всей Грузии. Консультация и заказ — по телефону или в WhatsApp.',
      cat ? `Категория: ${cat}.` : '',
    ].filter(Boolean).join(' ');
  }
  return [
    head,
    price ? `Price ${price} incl. VAT.` : 'Price on request.',
    `${avail}.`,
    'Shop in Batumi, delivery across Georgia. Advice and orders by phone or WhatsApp.',
    cat ? `Category: ${cat}.` : '',
  ].filter(Boolean).join(' ');
}

export const formatGel = (n) => `${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })} ₾`;

/* ------------------------------------------------------------ search */

// Product names are stored in Georgian, so a Russian/English one-word search
// ("насос", "pump") is mapped to the Georgian word stem. Brand and model
// searches (Latin letters, e.g. "grundfos", "PKm 60") work as they are.
const SEARCH_TERMS = [
  [/^(насос\S*|pumps?)$/, 'ტუმბო'],
  [/^(подшипник\S*|bearings?)$/, 'საკისარ'],
  [/^(погружн\S*|submersible)$/, 'ჩასაძირ'],
  [/^(двигател\S*|мотор\S*|motors?)$/, 'ძრავ'],
  [/^(скважин\S*|borehole\S*)$/, 'ჭაბურღილ'],
  [/^(поплав\S*|floats?)$/, 'ტივტივ'],
  [/^(труб\S*|pipes?)$/, 'მილ'],
  [/^(шланг\S*|hoses?)$/, 'შლანგ'],
  [/^(полив\S*|капельн\S*|irrigation|drip)$/, 'სარწყავ'],
  [/^(гидроаккумулятор\S*|бак\S*|tanks?)$/, 'ჰიდროფორ'],
  [/^(реле)$/, 'რელე'],
  [/^(манометр\S*|gauges?)$/, 'მანომეტრ'],
  [/^(кабел\S*|cables?)$/, 'კაბელ'],
  [/^(панел\S*|panels?)$/, 'პანელ'],
  [/^(преобразовател\S*|inverters?)$/, 'გარდამქმნელ'],
  [/^(вертикальн\S*|vertical)$/, 'ვერტიკალურ'],
  [/^(центробежн\S*|centrifugal)$/, 'ცენტრიდანულ'],
  [/^(самовсас\S*|self-priming)$/, 'თვითშემწოვ'],
  [/^(фитинг\S*|fittings?)$/, 'ფიტინგ'],
];

/** The search term to send to the catalog for a query typed on a RU/EN page. */
export function searchTerm(q, lang) {
  const s = String(q ?? '').trim();
  if (lang === 'ka' || !s) return s;
  const low = s.toLowerCase();
  for (const [re, ka] of SEARCH_TERMS) if (re.test(low)) return ka;
  return s;
}
