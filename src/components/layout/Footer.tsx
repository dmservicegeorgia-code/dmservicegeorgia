import { Clock, MapPin, Phone } from 'lucide-react';
import { useSettings } from '@/hooks';
import { phonesOf, telHref } from '@/utils';
import { tx, useI18n } from '@/i18n';

export function Footer() {
  const s = useSettings();
  const { lang } = useI18n();
  return (
    <footer className="border-t-4 border-aqua-500 bg-navy-950 text-sm text-navy-200">
      <div className="container-x flex flex-col gap-3 py-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="font-semibold text-white">© {new Date().getFullYear()} {s.companyName}</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-6">
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <Phone className="h-4 w-4 text-aqua-400" aria-hidden />
            {phonesOf(s).map((p, i) => (
              <span key={p} className="inline-flex items-center gap-2">
                {i > 0 && <span className="text-navy-400" aria-hidden>·</span>}
                <a href={telHref(p)} className="notranslate whitespace-nowrap font-semibold text-white hover:text-aqua-300" translate="no">{p}</a>
              </span>
            ))}
          </span>
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-aqua-400" aria-hidden />
            {tx(s.address, lang)}
          </span>
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 text-aqua-400" aria-hidden />
            {tx(s.workingHours, lang)}
          </span>
        </div>
      </div>
    </footer>
  );
}
