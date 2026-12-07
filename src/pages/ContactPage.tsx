import { Clock, Mail, MapPin, Phone, type LucideIcon } from 'lucide-react';
import { useSeo, useSettings } from '@/hooks';
import { phonesOf, telHref } from '@/utils';
import { ROUTES, SITE_URL } from '@/config';
import { breadcrumbLd, contactMeta, storeLd } from '@/seo/shared';
import { ContactButtons } from '@/components/layout/ContactButtons';

export default function ContactPage() {
  const s = useSettings();
  const meta = contactMeta(s);
  useSeo({
    title: meta.title,
    description: meta.description,
    jsonLd: [storeLd(s, SITE_URL), breadcrumbLd([{ name: 'პროდუქცია', path: ROUTES.products }, { name: 'კონტაქტი', path: ROUTES.contact }], SITE_URL)],
  });
  const rows: { icon: LucideIcon; value: string; href?: string }[] = [
    ...phonesOf(s).map((p) => ({ icon: Phone, value: p, href: telHref(p) })),
    { icon: Mail, value: s.email, href: `mailto:${s.email}` },
    { icon: MapPin, value: s.address, href: s.mapUrl },
    { icon: Clock, value: s.workingHours },
  ];
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">კონტაქტი</h1>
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
      <ContactButtons className="mt-8" message="გამარჯობა, მაქვს შეკითხვა." />
    </div>
  );
}
