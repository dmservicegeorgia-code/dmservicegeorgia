import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useSeo, useSettings } from '@/hooks';
import { telHref } from '@/utils';
import { ContactButtons } from '@/components/layout/ContactButtons';

export default function ContactPage() {
  const s = useSettings();
  useSeo({
    title: 'კონტაქტი',
    description: `დაგვიკავშირდით: ${s.phone}, ${s.email}. მისამართი: ${s.address}. ${s.workingHours}.`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: s.companyName,
      telephone: s.phone,
      email: s.email,
      address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'ბათუმი', addressCountry: 'GE' },
    },
  });
  const rows = [
    { icon: Phone, value: s.phone, href: telHref(s.phone) },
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
            <r.icon className="h-5 w-5 shrink-0 text-aqua-600" aria-hidden />
            {r.href ? (
              <a href={r.href} className="font-semibold text-navy-900 hover:text-aqua-700" {...(r.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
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
