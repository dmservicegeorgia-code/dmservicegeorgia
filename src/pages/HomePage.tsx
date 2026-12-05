import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ROUTES } from '@/config';
import { useCategories, useQuery, useSeo, useSettings } from '@/hooks';
import type { Paginated, ProductSummary } from '@/types';
import { telHref, whatsappHref } from '@/utils';
import { Img, SectionHeading, Skeleton } from '@/components/ui';
import { DynamicIcon } from '@/components/ui/Icon';
import { ProductGrid } from '@/components/product/ProductGrid';
import { SearchBox } from '@/components/layout/SearchBox';

function Hero() {
  const s = useSettings();
  const h = s.hero;
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      {/* decorative background: pure CSS/SVG, no image request */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(34,205,238,.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(43,98,163,.45),transparent_60%)]" />
      <svg className="absolute inset-0 -z-10 h-full w-full opacity-[0.07]" aria-hidden>
        <defs>
          <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M44 0H0V44" fill="none" stroke="#fff" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
      <svg className="absolute bottom-0 left-0 -z-10 h-24 w-full text-slate-50" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden>
        <path fill="currentColor" d="M0 64c120-21 240-32 360-21s240 43 360 43 240-32 360-43 240 0 360 21v32H0z" />
      </svg>

      <div className="container-x grid items-center gap-10 pb-28 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_.9fr] lg:pb-36 lg:pt-20">
        <div className="animate-fade-up">
          {h.eyebrow && (
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-aqua-300 ring-1 ring-inset ring-white/10">
              <span className="h-1.5 w-1.5 rounded-full bg-aqua-400" />
              {h.eyebrow}
            </p>
          )}
          <h1 className="text-[2rem] font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-[3.4rem]">{h.title}</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-200 sm:text-lg">{h.subtitle}</p>

          <div className="mt-8 max-w-xl rounded-2xl bg-white p-1.5 shadow-2xl shadow-navy-950/40">
            <SearchBox className="[&_input]:bg-white [&_input]:ring-0" />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={ROUTES.products} className="btn-aqua h-12 px-6 text-base">
              {h.ctaText}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a href={telHref(s.phone)} className="btn h-12 px-6 text-base text-white ring-1 ring-white/20 hover:bg-white/10">
              <Phone className="h-4 w-4" aria-hidden />
              {s.phone}
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy-200">
            {['ოფიციალური გარანტია', 'უფასო კონსულტაცია', 'მიწოდება საქართველოში'].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-aqua-400" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto hidden w-full max-w-md lg:block">
          <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-aqua-400/30 to-navy-500/10 blur-2xl" aria-hidden />
          <div className="relative overflow-hidden rounded-[2rem] bg-white/5 p-3 ring-1 ring-white/10 backdrop-blur">
            <Img
              src={h.bannerUrl}
              alt="სამრეწველო ტუმბო"
              width={800}
              height={800}
              priority
              className="aspect-square w-full rounded-[1.5rem] object-cover"
            />
          </div>
          <div className="absolute -left-10 bottom-10 rounded-2xl bg-white p-4 text-navy-900 shadow-lift">
            <p className="text-2xl font-extrabold">{s.about.stats[0]?.value}</p>
            <p className="text-xs font-medium text-slate-500">{s.about.stats[0]?.label}</p>
          </div>
          <div className="absolute -right-6 top-10 rounded-2xl bg-white p-4 text-navy-900 shadow-lift">
            <p className="text-2xl font-extrabold">{s.about.stats[2]?.value}</p>
            <p className="text-xs font-medium text-slate-500">{s.about.stats[2]?.label}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Categories() {
  const { data, loading } = useCategories();
  return (
    <section aria-labelledby="h-cat" className="container-x -mt-16 relative z-10">
      <div className="rounded-3xl bg-white p-5 shadow-lift ring-1 ring-slate-900/5 sm:p-8">
        <SectionHeading
          id="h-cat"
          eyebrow="კატეგორიები"
          title="იპოვეთ საჭირო აღჭურვილობა"
          action={
            <Link to={ROUTES.products} className="inline-flex items-center gap-1 text-sm font-semibold text-aqua-700 hover:gap-2 transition-all">
              სრული კატალოგი <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          }
        />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {!data && loading
            ? Array.from({ length: 8 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="aspect-[4/3.6] rounded-2xl" />
                </li>
              ))
            : data?.map((c) => (
                <li key={c.id}>
                  <Link
                    to={ROUTES.category(c.slug)}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl bg-slate-50 ring-1 ring-slate-900/5 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lift"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <Img
                        src={c.image}
                        alt={c.name}
                        width={400}
                        height={300}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 p-3 sm:p-4">
                      <div>
                        <h3 className="text-sm font-bold text-navy-900 sm:text-[15px]">{c.name}</h3>
                        <p className="text-xs text-slate-500">{c.productCount} პროდუქტი</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-aqua-600" aria-hidden />
                    </div>
                  </Link>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}

function ProductStrip({ id, eyebrow, title, featured }: { id: string; eyebrow: string; title: string; featured?: boolean }) {
  const { data, loading } = useQuery<Paginated<ProductSummary>>(`home:${id}`, (api) =>
    api.products.list({ page: 1, pageSize: 8, sort: 'newest', featured: featured || undefined }),
  );
  return (
    <section aria-labelledby={id} className="container-x py-14 sm:py-20">
      <SectionHeading
        id={id}
        eyebrow={eyebrow}
        title={title}
        action={
          <Link to={ROUTES.products} className="btn-ghost">
            ყველას ნახვა <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        }
      />
      <ProductGrid items={data?.items} loading={loading} />
    </section>
  );
}

function Advantages() {
  const s = useSettings();
  return (
    <section aria-labelledby="h-adv" className="bg-white py-14 sm:py-20">
      <div className="container-x">
        <SectionHeading id="h-adv" eyebrow="რატომ ჩვენ" title="საიმედო პარტნიორი წყალმომარაგებაში" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {s.advantages.map((a, i) => (
            <li key={i} className="group rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-900/5 transition hover:bg-navy-950 hover:text-white">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-navy-700 shadow-card transition group-hover:bg-aqua-500 group-hover:text-navy-950">
                <DynamicIcon name={a.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-base font-bold text-navy-900 transition group-hover:text-white">{a.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 transition group-hover:text-navy-200">{a.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function About() {
  const s = useSettings();
  return (
    <section aria-labelledby="h-about" className="container-x py-14 sm:py-20">
      <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-navy-900 p-6 text-white sm:p-10 lg:grid-cols-2 lg:p-14">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-aqua-400">კომპანია</p>
          <h2 id="h-about" className="text-2xl font-bold sm:text-3xl">
            {s.about.title}
          </h2>
          <p className="mt-4 leading-relaxed text-navy-200">{s.about.text}</p>
          <Link to={ROUTES.about} className="btn-aqua mt-6">
            გაიგეთ მეტი <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:gap-4">
          {s.about.stats.map((st) => (
            <div key={st.label} className="rounded-2xl bg-white/5 p-5 ring-1 ring-inset ring-white/10 sm:p-6">
              <dt className="text-sm text-navy-300">{st.label}</dt>
              <dd className="mt-1 text-3xl font-extrabold text-white sm:text-4xl">{st.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function ContactBlock() {
  const s = useSettings();
  const rows = [
    { icon: Phone, label: 'ტელეფონი', value: s.phone, href: telHref(s.phone) },
    { icon: Mail, label: 'ელ. ფოსტა', value: s.email, href: `mailto:${s.email}` },
    { icon: MapPin, label: 'მისამართი', value: s.address, href: s.mapUrl },
    { icon: Clock, label: 'სამუშაო საათები', value: s.workingHours },
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <ul className="grid gap-3 sm:grid-cols-2">
        {rows.map((r) => (
          <li key={r.label} className="card p-5">
            <r.icon className="h-5 w-5 text-aqua-600" aria-hidden />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{r.label}</p>
            {r.href ? (
              <a href={r.href} className="mt-1 block font-semibold text-navy-900 hover:text-aqua-700" {...(r.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {r.value}
              </a>
            ) : (
              <p className="mt-1 font-semibold text-navy-900">{r.value}</p>
            )}
          </li>
        ))}
      </ul>
      <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-aqua-500 to-navy-700 p-7 text-white sm:p-10">
        <svg className="absolute -right-10 -top-10 h-64 w-64 text-white/10" viewBox="0 0 100 100" aria-hidden>
          <path d="M50 5C35 25 22 38 22 55a28 28 0 0 0 56 0C78 38 65 25 50 5z" fill="currentColor" />
        </svg>
        <div className="relative">
          <h3 className="text-2xl font-bold sm:text-3xl">გჭირდებათ დახმარება შერჩევაში?</h3>
          <p className="mt-3 max-w-md text-white/85">
            მოგვწერეთ ჭის სიღრმე, საჭირო წარმადობა და დაწნევა — ჩვენი ინჟინერი შეგირჩევთ ოპტიმალურ ტუმბოს.
          </p>
        </div>
        <div className="relative mt-8 flex flex-wrap gap-3">
          <a href={whatsappHref(s.whatsapp, 'გამარჯობა, მჭირდება კონსულტაცია ტუმბოს შერჩევაზე.')} target="_blank" rel="noopener noreferrer" className="btn-wa h-12 px-6">
            <MessageCircle className="h-5 w-5" aria-hidden />
            WhatsApp
          </a>
          <a href={telHref(s.phone)} className="btn h-12 bg-white px-6 text-navy-900 hover:bg-navy-50">
            <Phone className="h-4 w-4" aria-hidden />
            დარეკვა
          </a>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const s = useSettings();
  useSeo({
    title: `${s.companyName} — ${s.companyTagline}`,
    description:
      'წყლის ტუმბოები, ვერტიკალური ტუმბოები, ჭაბურღილის ძრავები, საკისრები, ტივტივები, ელექტრო აღჭურვილობა და სარწყავი მილები საქართველოში. შეუკვეთეთ WhatsApp-ით.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: s.companyName,
      telephone: s.phone,
      email: s.email,
      address: { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'GE' },
    },
  });
  return (
    <>
      <Hero />
      <Categories />
      <ProductStrip id="h-featured" eyebrow="რჩეული" title="პოპულარული პროდუქცია" featured />
      <Advantages />
      <ProductStrip id="h-recent" eyebrow="სიახლეები" title="ბოლოს დამატებული" />
      <About />
      <section aria-labelledby="h-contact" className="container-x pb-20">
        <SectionHeading id="h-contact" eyebrow="კონტაქტი" title="დაგვიკავშირდით" />
        <ContactBlock />
      </section>
    </>
  );
}
