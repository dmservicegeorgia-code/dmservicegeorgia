import { Clock, Mail, MapPin, Phone, type LucideIcon } from 'lucide-react';
import { useSeo, useSettings } from '@/hooks';
import { phonesOf, telHref } from '@/utils';
import { ROUTES, SITE_URL } from '@/config';
import { breadcrumbLd, contactMeta, storeLd } from '@/seo/shared';
import { ContactButtons } from '@/components/layout/ContactButtons';
import { tx, useI18n } from '@/i18n';

export default function ContactPage() {
  const s = useSettings();
  const { t, to, lang } = useI18n();
  const meta = contactMeta(s, lang);
  useSeo({
    title: meta.title,
    description: meta.description,
    jsonLd: [
      storeLd(s, SITE_URL, lang),
      breadcrumbLd([{ name: t('products'), path: to(ROUTES.products) }, { name: t('contact'), path: to(ROUTES.contact) }], SITE_URL),
    ],
  });
  const rows: { icon: LucideIcon; value: string; href?: string }[] = [
    ...phonesOf(s).map((p) => ({ icon: Phone, value: p, href: telHref(p) })),
    { icon: Mail, value: s.email, href: `mailto:${s.email}` },
    { icon: MapPin, value: tx(s.address, lang), href: s.mapUrl },
    { icon: Clock, value: tx(s.workingHours, lang) },
  ];
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{t('contact')}</h1>
      <ul className="mt-6 space-y-3">
        {rows.map((r) => (
          <li key={r.value} className="flex items-center gap-3 text-lg">
            <r.icon className="h-5 w-5 shrink-0 text-navy-500" aria-hidden />
            {r.href ? (
              <a href={r.href} className="font-semibold text-navy-900 hover:text-navy-600" {...(r.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {r.value}
              </a>
            ) : (
              <span className="font-semibold text-navy-900">{r.value}</span>
            )}
          </li>
        ))}
      </ul>
      <ContactButtons className="mt-8" message={t('waContact')} />
    </div>
  );
}
