import { Clock, Cog, Droplets, Gauge, MapPin, Settings2, Wrench, Zap, type LucideIcon } from 'lucide-react';
import { useSeo, useSettings } from '@/hooks';
import { ROUTES, SITE_URL } from '@/config';
import { breadcrumbLd, serviceMeta, storeLd } from '@/seo/shared';
import { ContactButtons } from '@/components/layout/ContactButtons';
import { LogoMark } from '@/components/layout/Logo';
import { tx, useI18n } from '@/i18n';

/** Icons cycle over the service list (the list itself is edited in the admin). */
const ICONS: LucideIcon[] = [Wrench, Cog, Settings2, Zap, Droplets, Gauge];

export default function ServicePage() {
  const s = useSettings();
  const { t, to, lang } = useI18n();
  const title = tx(s.service.title, lang);
  const text = tx(s.service.text, lang);
  const items = s.service.items.map((i) => tx(i, lang));
  const meta = serviceMeta(s, lang);
  useSeo({
    title: meta.title,
    description: meta.description,
    jsonLd: [
      storeLd(s, SITE_URL, lang),
      breadcrumbLd([{ name: t('products'), path: to(ROUTES.products) }, { name: title, path: to(ROUTES.service) }], SITE_URL),
    ],
  });

  return (
    <div className="container-x max-w-5xl py-8 sm:py-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 px-6 py-10 text-white shadow-lift sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -right-28 -top-32 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(closest-side,rgba(222,222,46,.28),transparent)]" aria-hidden />
        <div className="pointer-events-none absolute -bottom-36 -left-24 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(129,127,214,.35),transparent)]" aria-hidden />
        <LogoMark className="pointer-events-none absolute -bottom-10 -right-8 h-56 w-56 rotate-[-8deg] opacity-[0.12] sm:h-72 sm:w-72" />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-aqua-500 px-3.5 py-1.5 text-sm font-bold text-navy-950 shadow-sm">
            <Wrench className="h-4 w-4" aria-hidden />
            {t('serviceBadge')}
          </span>
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{title}</h1>
          <div className="mt-4 h-1.5 w-20 rounded-full bg-aqua-500" aria-hidden />
          <p className="mt-5 text-lg leading-relaxed text-navy-100">{text}</p>
        </div>
      </section>

      {/* Services */}
      {items.length > 0 && (
        <section className="mt-10" aria-labelledby="services-heading">
          <h2 id="services-heading" className="flex items-center gap-3 text-xl font-bold text-navy-900 sm:text-2xl">
            <span className="h-7 w-1.5 rounded-full bg-aqua-500" aria-hidden />
            {t('whatWeDo')}
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <li
                  key={item}
                  className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-navy-100 bg-white p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:border-navy-300 hover:shadow-lift"
                >
                  <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-aqua-500 transition-transform duration-300 group-hover:scale-x-100" aria-hidden />
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-navy-700 to-navy-900 text-aqua-400 shadow-sm">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <span className="pr-5 pt-0.5 font-semibold leading-snug text-navy-900">{item}</span>
                  <span className="absolute right-4 top-3 text-xs font-bold text-slate-500" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Contact */}
      <section className="mt-10 overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-card">
        <div className="h-1.5 bg-gradient-to-r from-navy-800 via-navy-600 to-aqua-500" aria-hidden />
        <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="text-xl font-bold text-navy-900 sm:text-2xl">{t('contactUs')}</h2>
            <p className="mt-1.5 text-slate-700">{t('contactUsText')}</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              {s.address && (
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-navy-600" aria-hidden />
                  {tx(s.address, lang)}
                </li>
              )}
              {s.workingHours && (
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-navy-600" aria-hidden />
                  {tx(s.workingHours, lang)}
                </li>
              )}
            </ul>
          </div>
          <ContactButtons className="md:max-w-sm md:justify-end" message={t('waService')} />
        </div>
      </section>
    </div>
  );
}
