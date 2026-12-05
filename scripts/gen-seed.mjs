// Builds the mock seed catalog (JSON) used by the prototype data layer and by
// the pre-render script. Run: node scripts/gen-seed.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../src/mock/seed/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const img = (file, i = 0) => ({
  id: `img-${file}-${i}`,
  url: `/img/products/${file}.svg`,
  thumb: `/img/products/${file}.svg`,
  width: 800,
  height: 800,
});

const categories = [
  ['pumps', 'ტუმბოები', 'ზედაპირული ცენტრიდანული, თვითშემწოვი და საყოფაცხოვრებო ტუმბოები', 'surface-blue'],
  ['bearings', 'საკისრები', 'ბურთულოვანი და როლიკური საკისრები ტუმბოებისა და ძრავებისთვის', 'bearing-steel'],
  ['vertical-pumps', 'ვერტიკალური ტუმბოები', 'მრავალსაფეხურიანი ვერტიკალური ტუმბოები მაღალი წნევისთვის', 'vertical-red'],
  ['electrical', 'ელექტროობა', 'მართვის პანელები, კაბელები, დაცვის ავტომატიკა', 'panel-navy'],
  ['float-switches', 'ტივტივები', 'დონის რეგულატორები რეზერვუარებისა და ჭებისთვის', 'float-orange'],
  ['irrigation-pipes', 'სარწყავი მილები', 'წვეთოვანი და PE მილები სარწყავი სისტემებისთვის', 'pipe-green'],
  ['borehole-motors', 'ჭაბურღილის ძრავები', 'ჩასაძირი ძრავები 4" და 6" ჭაბურღილის ტუმბოებისთვის', 'motor-blue'],
  ['misc', 'სხვადასხვა', 'ჰიდროფორები, მანომეტრები და აქსესუარები', 'tank-blue'],
].map(([slug, name, description, image], i) => ({
  id: `cat-${slug}`,
  slug,
  name,
  description,
  image: `/img/products/${image}.svg`,
  order: i,
}));

const s = (name, value, unit = '', group = 'rated') => ({ name, value: String(value), unit, group });

let seq = 0;
const products = [];
const add = (cat, p) => {
  seq += 1;
  const day = new Date(Date.UTC(2026, 10, 30) - seq * 86400000 * 1.7);
  const slugBase = `${p.brand}-${p.model}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  products.push({
    id: `p-${String(seq).padStart(4, '0')}`,
    slug: slugBase,
    name: p.name,
    model: p.model,
    brand: p.brand,
    categoryId: `cat-${cat}`,
    description: p.description,
    images: p.images.map((f, i) => ({ ...img(f, i), alt: `${p.name} ${p.model}` })),
    specs: p.specs.map((x, i) => ({ id: `sp-${seq}-${i}`, ...x })),
    availability: p.availability ?? 'in_stock',
    price: p.price ?? null,
    featured: p.featured ?? false,
    published: p.published ?? true,
    createdAt: day.toISOString(),
    updatedAt: day.toISOString(),
  });
};

// ---------- ტუმბოები ----------
const surface = [
  ['Pedrollo', 'PKm 60', 'ზედაპირული ვორტექსული ტუმბო', 0.37, 1, 220, 2.6, 2900, 40, 38, 'red', 189, true],
  ['Pedrollo', 'JSWm 2CX', 'თვითშემწოვი ჭავლური ტუმბო', 1.1, 1, 220, 7.2, 2900, 80, 52, 'red', 465, true],
  ['DAB', 'JET 102 M', 'თვითშემწოვი ჭავლური ტუმბო', 0.75, 1, 220, 4.9, 2800, 50, 45, 'green', 389],
  ['Grundfos', 'CM 3-5', 'ჰორიზონტალური მრავალსაფეხურიანი ტუმბო', 0.7, 1, 230, 3.5, 2900, 70, 48, 'steel', 820, true],
  ['Leo', 'XKJ-1104SA', 'თვითშემწოვი ტუმბო ჩაშენებული ავტომატიკით', 1.1, 1, 220, 5.6, 2850, 60, 50, 'blue', 310],
  ['Calpeda', 'NM 32/16A', 'ცენტრიდანული მონობლოკ ტუმბო', 3.0, 3, 380, 6.4, 2900, 330, 36, 'blue', 1450],
  ['Wilo', 'Initial JET 4-4', 'საყოფაცხოვრებო ჭავლური ტუმბო', 0.8, 1, 230, 3.8, 2850, 75, 44, 'navy', null, false, 'on_order'],
  ['Pedrollo', 'CPm 158', 'ცენტრიდანული ტუმბო', 0.75, 1, 220, 4.0, 2900, 90, 33.5, 'red', 345],
  ['Leo', 'ACm110B2', 'ცენტრიდანული ტუმბო თუჯის კორპუსით', 1.1, 1, 220, 6.5, 2850, 115, 31, 'blue', 275],
];
for (const [brand, model, title, kw, ph, v, a, rpm, q, h, color, price, featured, availability] of surface) {
  add('pumps', {
    brand, model, price, featured, availability,
    name: `${title} ${brand}`,
    description: `${brand} ${model} — საიმედო ${title.toLowerCase()} საცხოვრებელი სახლების, აგარაკებისა და მცირე მეურნეობების წყალმომარაგებისთვის. გამოირჩევა მაღალი ეფექტურობით, ხმაურის დაბალი დონით და ხანგრძლივი მომსახურების ვადით. შესაფერისია სუფთა წყლის გადასატუმბად, ჰიდროფორთან ერთად ავტომატური სისტემის ასაწყობად და ბაღის მორწყვისთვის.`,
    images: [`surface-${color}`, `surface-steel`, `gauge-${color}`],
    specs: [
      s('ნომინალური სიმძლავრე', kw, 'kW'),
      s('ნომინალური ძაბვა', v, 'V'),
      s('ნომინალური დენი', a, 'A'),
      s('ბრუნვის სიჩქარე', rpm, 'RPM'),
      s('სიხშირე', 50, 'Hz'),
      s('ფაზა', ph === 1 ? 'ერთფაზიანი' : 'სამფაზიანი'),
      s('მაქს. წარმადობა', q, 'ლ/წთ', 'technical'),
      s('მაქს. დაწნევა', h, 'მ', 'technical'),
      s('შემავალი / გამავალი დიამეტრი', '1" / 1"', '', 'technical'),
      s('დაცვის კლასი', 'IP44', '', 'technical'),
      s('წყლის მაქს. ტემპერატურა', 60, '°C', 'technical'),
    ],
  });
}

// ---------- ვერტიკალური ტუმბოები ----------
const vertical = [
  ['Grundfos', 'CR 5-10', 2.2, 380, 4.6, 5.0, 80, 'steel', 3250, true],
  ['Grundfos', 'CRN 10-6', 3.0, 380, 6.1, 10, 72, 'steel', 4980],
  ['DAB', 'KVC 35/80 M', 1.1, 220, 7.0, 4.8, 75, 'green', 1280, true],
  ['Pedrollo', 'MKm 5/6', 1.1, 220, 6.8, 6.0, 62, 'red', 1190],
  ['Wilo', 'MVI 806', 2.2, 380, 4.8, 8.0, 68, 'red', 2780],
  ['Leo', 'LVR 4-10', 1.5, 380, 3.4, 4.0, 85, 'blue', 1640],
  ['Calpeda', 'MXV 25-212', 0.9, 220, 5.2, 3.6, 55, 'blue', null, false, 'on_order'],
];
for (const [brand, model, kw, v, a, q, h, color, price, featured, availability] of vertical) {
  add('vertical-pumps', {
    brand, model, price, featured, availability,
    name: `ვერტიკალური მრავალსაფეხურიანი ტუმბო ${brand}`,
    description: `${brand} ${model} არის ვერტიკალური მრავალსაფეხურიანი ცენტრიდანული ტუმბო უჟანგავი ფოლადის სამუშაო ნაწილებით. გამოიყენება წნევის ასამაღლებელ სადგურებში, სამრეწველო ციკლებში, სარწყავ სისტემებსა და მრავალსართულიანი შენობების წყალმომარაგებაში. კომპაქტური კონსტრუქცია იკავებს მცირე ფართობს და ადვილად ემსახურება.`,
    images: [`vertical-${color}`, `vertical-steel`, `panel-navy`],
    specs: [
      s('ნომინალური სიმძლავრე', kw, 'kW'),
      s('ნომინალური ძაბვა', v, 'V'),
      s('ნომინალური დენი', a, 'A'),
      s('ბრუნვის სიჩქარე', 2900, 'RPM'),
      s('სიხშირე', 50, 'Hz'),
      s('მაქს. წარმადობა', q, 'მ³/სთ', 'technical'),
      s('მაქს. დაწნევა', h, 'მ', 'technical'),
      s('საფეხურების რაოდენობა', Math.round(h / 8), '', 'technical'),
      s('შემავალი / გამავალი დიამეტრი', 'DN32 / DN32', '', 'technical'),
      s('სამუშაო ნაწილების მასალა', 'AISI 304', '', 'technical'),
    ],
  });
}

// ---------- ჭაბურღილის ძრავები ----------
const motors = [
  ['Franklin Electric', '4" 2W 0.75kW', 4, 0.75, 220, 5.9, 'blue', 980, true],
  ['Franklin Electric', '4" 3W 1.5kW', 4, 1.5, 380, 4.0, 'blue', 1420],
  ['Pedrollo', '4PD 1.1kW', 4, 1.1, 220, 7.8, 'red', 870],
  ['Leo', '4XRM 2.2kW', 4, 2.2, 380, 5.6, 'steel', 1150],
  ['Franklin Electric', '6" 7.5kW', 6, 7.5, 380, 17.5, 'blue', 3900, true],
  ['Coverco', 'MAC 6" 11kW', 6, 11, 380, 24, 'steel', 5200, false, 'on_order'],
  ['Pedrollo', '4PD 2.2kW', 4, 2.2, 380, 5.5, 'red', 1240, false, 'out_of_stock'],
];
for (const [brand, model, inch, kw, v, a, color, price, featured, availability] of motors) {
  add('borehole-motors', {
    brand, model, price, featured, availability,
    name: `ჩასაძირი ძრავა ${inch}" ${brand}`,
    description: `${brand} ${model} — ${inch} დიუმიანი ჩასაძირი ძრავა ჭაბურღილის ტუმბოებისთვის. ჰერმეტული კონსტრუქცია, წყლით გაგრილება და თერმული დაცვა უზრუნველყოფს უწყვეტ მუშაობას მძიმე პირობებში. თავსებადია NEMA სტანდარტის ჰიდრავლიკურ ნაწილებთან.`,
    images: [`motor-${color}`, `borehole-${color}`, `cable-steel`],
    specs: [
      s('ნომინალური სიმძლავრე', kw, 'kW'),
      s('ნომინალური ძაბვა', v, 'V'),
      s('ნომინალური დენი', a, 'A'),
      s('ბრუნვის სიჩქარე', 2850, 'RPM'),
      s('სიხშირე', 50, 'Hz'),
      s('ძრავის დიამეტრი', `${inch}"`, '', 'technical'),
      s('მიერთების სტანდარტი', 'NEMA', '', 'technical'),
      s('დაცვის კლასი', 'IP68', '', 'technical'),
      s('ჩაძირვის მაქს. სიღრმე', inch === 4 ? 150 : 350, 'მ', 'technical'),
      s('იზოლაციის კლასი', 'B', '', 'technical'),
    ],
  });
}
// borehole pumps (complete units) go into ტუმბოები
const bpumps = [
  ['Pedrollo', '4SR 2/13', 0.75, 220, 5.4, 50, 88, 'red', 1350, true],
  ['DAB', 'S4 4/14', 1.1, 220, 7.4, 80, 96, 'green', 1580],
  ['Leo', '4XRm 3/14', 1.1, 220, 7.2, 60, 90, 'steel', 960],
];
for (const [brand, model, kw, v, a, q, h, color, price, featured] of bpumps) {
  add('pumps', {
    brand, model, price, featured,
    name: `ჭაბურღილის ტუმბო ${brand}`,
    description: `${brand} ${model} — 4" ჭაბურღილის ტუმბო ძრავით, განკუთვნილი ღრმა ჭაბურღილებიდან სუფთა წყლის ამოსატუმბად. ჰიდრავლიკა დამზადებულია უჟანგავი ფოლადისა და ტექნოპოლიმერისგან, ქვიშისადმი მდგრადი მუშა თვლებით.`,
    images: [`borehole-${color}`, `motor-${color}`, `cable-steel`],
    specs: [
      s('ნომინალური სიმძლავრე', kw, 'kW'),
      s('ნომინალური ძაბვა', v, 'V'),
      s('ნომინალური დენი', a, 'A'),
      s('ბრუნვის სიჩქარე', 2850, 'RPM'),
      s('სიხშირე', 50, 'Hz'),
      s('მაქს. წარმადობა', q, 'ლ/წთ', 'technical'),
      s('მაქს. დაწნევა', h, 'მ', 'technical'),
      s('გამავალი დიამეტრი', '1¼"', '', 'technical'),
      s('ქვიშის დასაშვები შემცველობა', 150, 'გ/მ³', 'technical'),
    ],
  });
}

// ---------- საკისრები ----------
const bearings = [
  ['SKF', '6203-2RS', 17, 40, 12, 9.95, 'steel', 18],
  ['SKF', '6204-2Z', 20, 47, 14, 13.5, 'steel', 22, true],
  ['FAG', '6305-2RSR', 25, 62, 17, 23.6, 'navy', 34],
  ['NSK', '6206DDU', 30, 62, 16, 20.3, 'blue', 29],
  ['SKF', '6306-2RS1', 30, 72, 19, 29.6, 'steel', 41],
  ['FAG', '6202-2Z', 15, 35, 11, 7.8, 'navy', 14],
  ['NSK', '6305ZZ', 25, 62, 17, 23.6, 'blue', 31, false, 'out_of_stock'],
];
for (const [brand, model, d, D, B, C, color, price, featured, availability] of bearings) {
  add('bearings', {
    brand, model, price, featured, availability,
    name: `ბურთულოვანი საკისარი ${brand}`,
    description: `${brand} ${model} — ერთრიგიანი რადიალური ბურთულოვანი საკისარი ორმხრივი დაცვით. გამოიყენება ელექტროძრავებსა და ტუმბოებში. ქარხნული შეზეთვა და ზუსტი დამუშავება უზრუნველყოფს ჩუმ და ხანგრძლივ მუშაობას.`,
    images: [`bearing-${color}`, `bearing-steel`],
    specs: [
      s('შიდა დიამეტრი (d)', d, 'მმ', 'technical'),
      s('გარე დიამეტრი (D)', D, 'მმ', 'technical'),
      s('სიგანე (B)', B, 'მმ', 'technical'),
      s('დინამიკური დატვირთვა (C)', C, 'kN', 'technical'),
      s('მაქს. ბრუნვის სიჩქარე', Math.round(380000 / D), 'RPM'),
      s('დაცვის ტიპი', model.includes('Z') && !model.includes('RS') ? 'ლითონის ფარი' : 'რეზინის ჩობალი', '', 'technical'),
    ],
  });
}

// ---------- ელექტროობა ----------
const electrical = [
  ['DM Control', 'MP-1.5 M', 'ტუმბოს მართვის პანელი', 'navy', 420, true, [
    s('ნომინალური სიმძლავრე', '0.37 – 1.5', 'kW'), s('ნომინალური ძაბვა', 220, 'V'), s('მაქს. დენი', 12, 'A'),
    s('დაცვა', 'მშრალი სვლა, გადატვირთვა', '', 'technical'), s('დაცვის კლასი', 'IP55', '', 'technical')]],
  ['DM Control', 'MP-7.5 T', 'სამფაზიანი მართვის პანელი', 'blue', 980, false, [
    s('ნომინალური სიმძლავრე', '4 – 7.5', 'kW'), s('ნომინალური ძაბვა', 380, 'V'), s('მაქს. დენი', 18, 'A'),
    s('გაშვების ტიპი', 'პირდაპირი (DOL)', '', 'technical'), s('დაცვის კლასი', 'IP55', '', 'technical')]],
  ['Italtecnica', 'Brio Top', 'ელექტრონული წნევის რეგულატორი', 'steel', 210, true, [
    s('ნომინალური ძაბვა', 230, 'V'), s('მაქს. დენი', 12, 'A'), s('სიხშირე', 50, 'Hz'),
    s('ჩართვის წნევა', '1.5 – 3.0', 'ბარი', 'technical'), s('მიერთება', '1" × 1"', '', 'technical')]],
  ['Schneider Electric', 'GV2ME10', 'ძრავის დამცავი ავტომატი', 'green', 115, false, [
    s('რეგულირების დიაპაზონი', '4 – 6.3', 'A'), s('ნომინალური ძაბვა', 690, 'V'),
    s('პოლუსები', 3, '', 'technical'), s('მონტაჟი', 'DIN რელსი', '', 'technical')]],
  ['Pedrollo', 'Cable 4×1.5', 'ჩასაძირი კაბელი', 'steel', 6.5, false, [
    s('კვეთი', '4 × 1.5', 'მმ²'), s('ნომინალური ძაბვა', '450/750', 'V'),
    s('გარსი', 'წყალგაუმტარი EPR', '', 'technical'), s('ფასი მითითებულია', '1 მეტრზე', '', 'technical')]],
  ['Leo', 'VFD-2.2', 'სიხშირის გარდამქმნელი', 'navy', 690, false, [
    s('ნომინალური სიმძლავრე', 2.2, 'kW'), s('ნომინალური ძაბვა', '220 → 220', 'V'), s('გამავალი სიხშირე', '0 – 400', 'Hz'),
    s('მართვა', 'მუდმივი წნევა (PID)', '', 'technical'), s('დაცვის კლასი', 'IP20', '', 'technical')], 'on_order'],
];
for (const [brand, model, title, color, price, featured, specs, availability] of electrical) {
  add('electrical', {
    brand, model, price, featured, availability, specs,
    name: `${title} ${brand}`,
    description: `${title} ${brand} ${model} — საიმედო ელექტრო კომპონენტი ტუმბოს სისტემის უსაფრთხო და ავტომატური მუშაობისთვის. აკმაყოფილებს ევროპულ სტანდარტებს და მარტივად მონტაჟდება.`,
    images: title.includes('კაბელი') ? ['cable-steel', 'cable-red'] : [`panel-${color}`, 'panel-steel'],
  });
}

// ---------- ტივტივები ----------
const floats = [
  ['Pedrollo', 'VIMAC 3m', 3, 'orange', 48, true],
  ['Pedrollo', 'VIMAC 5m', 5, 'orange', 58],
  ['DAB', 'Float Switch 10m', 10, 'blue', 72],
  ['Leo', 'FS-5', 5, 'navy', 32],
  ['Italtecnica', 'Ital 20m', 20, 'green', 95, false, 'on_order'],
];
for (const [brand, model, len, color, price, featured, availability] of floats) {
  add('float-switches', {
    brand, model, price, featured, availability,
    name: `დონის ტივტივა ${len} მ კაბელით`,
    description: `${brand} ${model} — მექანიკური ტივტივა წყლის დონის სამართავად რეზერვუარებში, ჭებში და დრენაჟის ჭაში. მუშაობს როგორც შევსების, ისე დაცლის რეჟიმში. ${len} მეტრიანი კაბელი, ზემოქმედებისადმი მდგრადი პოლიპროპილენის კორპუსი.`,
    images: [`float-${color}`, 'float-steel'],
    specs: [
      s('კაბელის სიგრძე', len, 'მ'), s('მაქს. დენი', 10, 'A'), s('ნომინალური ძაბვა', 250, 'V'),
      s('კორპუსის მასალა', 'პოლიპროპილენი', '', 'technical'), s('სამუშაო ტემპერატურა', '0 – 50', '°C', 'technical'),
    ],
  });
}

// ---------- სარწყავი მილები ----------
const pipes = [
  ['Irritec', 'Drip 16mm 20cm', 'წვეთოვანი სარწყავი მილი 16 მმ', 16, 'green', 0.45, true, 'წვეთამებს შორის 20 სმ'],
  ['Irritec', 'Drip 16mm 30cm', 'წვეთოვანი სარწყავი მილი 16 მმ', 16, 'green', 0.4, false, 'წვეთამებს შორის 30 სმ'],
  ['Pestan', 'PE 32 PN10', 'პოლიეთილენის მილი 32 მმ', 32, 'navy', 2.9, false, 'PN10'],
  ['Pestan', 'PE 50 PN10', 'პოლიეთილენის მილი 50 მმ', 50, 'navy', 6.2, false, 'PN10'],
  ['Rain', 'Lay-flat 2"', 'ბრტყელი სარწყავი შლანგი 2"', 50, 'blue', 3.8, false, 'დასაკეცი'],
];
for (const [brand, model, title, dn, color, price, featured, note] of pipes) {
  add('irrigation-pipes', {
    brand, model, price, featured,
    name: title,
    description: `${title} (${brand} ${model}) — მაღალი ხარისხის UV-მდგრადი მასალა, განკუთვნილია ბაღის, სათბურისა და ფერმერული მეურნეობის სარწყავი სისტემებისთვის. ${note}. ფასი მითითებულია 1 მეტრზე; ხელმისაწვდომია ხვიებად.`,
    images: [`pipe-${color}`, 'pipe-steel'],
    specs: [
      s('დიამეტრი', dn, 'მმ'), s('სამუშაო წნევა', dn > 20 ? 10 : 2.5, 'ბარი'),
      s('ხვიის სიგრძე', dn > 20 ? 100 : 500, 'მ', 'technical'), s('მასალა', 'LDPE / HDPE', '', 'technical'),
      s('შენიშვნა', note, '', 'technical'),
    ],
  });
}

// ---------- სხვადასხვა ----------
const misc = [
  ['Varem', 'Maxivarem 24L', 'ჰიდროფორის ავზი 24 ლ', 'tank-blue', 155, true, [s('მოცულობა', 24, 'ლ'), s('მაქს. წნევა', 10, 'ბარი'), s('მიერთება', '1"', '', 'technical'), s('მემბრანა', 'EPDM, შეცვლადი', '', 'technical')]],
  ['Varem', 'Maxivarem 100L', 'ჰიდროფორის ავზი 100 ლ', 'tank-red', 420, false, [s('მოცულობა', 100, 'ლ'), s('მაქს. წნევა', 10, 'ბარი'), s('მიერთება', '1"', '', 'technical'), s('მონტაჟი', 'ვერტიკალური', '', 'technical')]],
  ['Aquasystem', 'VAV 50L', 'ჰიდროფორის ავზი 50 ლ', 'tank-steel', 260, false, [s('მოცულობა', 50, 'ლ'), s('მაქს. წნევა', 8, 'ბარი'), s('მიერთება', '1"', '', 'technical')]],
  ['Italtecnica', 'PM/5 1/4"', 'წნევის რელე', 'gauge-steel', 38, false, [s('რეგულირების დიაპაზონი', '1 – 5', 'ბარი'), s('მაქს. დენი', 12, 'A'), s('მიერთება', '1/4"', '', 'technical')]],
  ['Watts', 'MDR 63', 'მანომეტრი 0–10 ბარი', 'gauge-blue', 19, false, [s('დიაპაზონი', '0 – 10', 'ბარი'), s('დიამეტრი', 63, 'მმ'), s('მიერთება', '1/4" რადიალური', '', 'technical')]],
  ['Pedrollo', 'Kit 5-way', 'ხუთგზიანი ფიტინგი ჰიდროფორისთვის', 'gauge-orange', 24, false, [s('მიერთება', '1"', ''), s('მასალა', 'სპილენძი', '', 'technical')]],
];
for (const [brand, model, title, image, price, featured, specs] of misc) {
  add('misc', {
    brand, model, price, featured, specs,
    name: title,
    description: `${title} — ${brand} ${model}. ხარისხიანი აქსესუარი ტუმბოს სისტემის აწყობისა და სტაბილური წნევის შესანარჩუნებლად. მიწოდება საწყობიდან, საჭიროების შემთხვევაში — მონტაჟის კონსულტაცია.`,
    images: [image, image.split('-')[0] + '-steel'].filter((v, i, a) => a.indexOf(v) === i),
  });
}

// dedupe slugs
const seen = new Map();
for (const p of products) {
  const n = seen.get(p.slug) ?? 0;
  seen.set(p.slug, n + 1);
  if (n) p.slug = `${p.slug}-${n + 1}`;
}

const settings = {
  companyName: 'DM Service Georgia',
  companyTagline: 'ტუმბოები და სამრეწველო აღჭურვილობა',
  logoUrl: '',
  phone: '+995 591 196 612',
  whatsapp: '995591196612',
  email: 'dmservicegeorgia@gmail.com',
  address: 'ბათუმი, ბაგრატიონის ქ. N141',
  workingHours: 'ორშ–შაბ: 09:00 – 19:00',
  mapUrl: 'https://maps.google.com/?q=%E1%83%91%E1%83%90%E1%83%92%E1%83%A0%E1%83%90%E1%83%A2%E1%83%98%E1%83%9D%E1%83%9C%E1%83%98%E1%83%A1+141+%E1%83%91%E1%83%90%E1%83%97%E1%83%A3%E1%83%9B%E1%83%98',
  facebookUrl: 'https://facebook.com',
  hero: {
    eyebrow: '15+ წელი ბაზარზე',
    title: 'წყალმომარაგების აღჭურვილობა, რომელიც არ გაგაჩერებთ',
    subtitle: 'ტუმბოები, ჭაბურღილის ძრავები, ავტომატიკა და სარწყავი სისტემები წამყვანი ევროპული მწარმოებლებისგან — კონსულტაციით, მონტაჟით და გარანტიით.',
    ctaText: 'კატალოგის ნახვა',
    bannerUrl: '/img/products/vertical-steel.svg',
  },
  about: {
    title: 'ჩვენ შესახებ',
    text: 'DM Service Georgia 2010 წლიდან ამარაგებს საქართველოს ბაზარს წყლის ტუმბოებით, ჭაბურღილის ძრავებით, ელექტრო აღჭურვილობითა და სარწყავი სისტემებით. ვთანამშრომლობთ Pedrollo-ს, Grundfos-ის, DAB-ის, Franklin Electric-ისა და SKF-ის ოფიციალურ დისტრიბუტორებთან. ჩვენი ინჟინრები დაგეხმარებიან სწორი აღჭურვილობის შერჩევაში, მონტაჟსა და სერვისში — კერძო სახლიდან დაწყებული, ფერმერული და სამრეწველო ობიექტებით დამთავრებული.',
    stats: [
      { value: '15+', label: 'წელი გამოცდილება' },
      { value: '4 500+', label: 'კმაყოფილი კლიენტი' },
      { value: '1 200+', label: 'პროდუქტი საწყობში' },
      { value: '24 სთ', label: 'მიწოდება რეგიონებში' },
    ],
  },
  advantages: [
    { icon: 'ShieldCheck', title: 'ოფიციალური გარანტია', text: 'ყველა პროდუქტს თან ახლავს მწარმოებლის გარანტია და სერვისი.' },
    { icon: 'Wrench', title: 'მონტაჟი და სერვისი', text: 'ჩვენი ინჟინრები დაამონტაჟებენ და მოემსახურებიან სისტემას.' },
    { icon: 'Truck', title: 'სწრაფი მიწოდება', text: 'ბათუმში იმავე დღეს, რეგიონებში 24 საათში.' },
    { icon: 'Headset', title: 'უფასო კონსულტაცია', text: 'დაგეხმარებით ტუმბოს შერჩევაში თქვენი ჭის და სისტემის მიხედვით.' },
  ],
};

writeFileSync(new URL('categories.json', OUT), JSON.stringify(categories, null, 1));
writeFileSync(new URL('products.json', OUT), JSON.stringify(products, null, 1));
writeFileSync(new URL('settings.json', OUT), JSON.stringify(settings, null, 1));
console.log(`categories: ${categories.length}, products: ${products.length}`);
