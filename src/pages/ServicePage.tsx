import { CheckCircle2 } from 'lucide-react';
import { useSeo, useSettings } from '@/hooks';
import { ROUTES, SITE_URL } from '@/config';
import { breadcrumbLd, serviceMeta, storeLd } from '@/seo/shared';
import { ContactButtons } from '@/components/layout/ContactButtons';

export default function ServicePage() {
  const s = useSettings();
  const { title, text, items } = s.service;
  const meta = serviceMeta(s);
  useSeo({
    title: meta.title,
    description: meta.description,
    jsonLd: [storeLd(s, SITE_URL), breadcrumbLd([{ name: 'პროდუქცია', path: ROUTES.products }, { name: title, path: ROUTES.service }], SITE_URL)],
  });
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-slate-700">{text}</p>
      {items.length > 0 && (
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-2.5 rounded-xl bg-white p-4 font-medium text-navy-900 ring-1 ring-slate-200">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-navy-500" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      )}
      <ContactButtons className="mt-8" message="გამარჯობა, მაინტერესებს შეკეთება / სერვისი." />
    </div>
  );
}
