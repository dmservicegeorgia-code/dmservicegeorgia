import { Clock, MapPin, Phone } from 'lucide-react';
import { useSettings } from '@/hooks';
import { telHref } from '@/utils';

export function Footer() {
  const s = useSettings();
  return (
    <footer className="border-t-4 border-aqua-500 bg-navy-950 text-sm text-navy-200">
      <div className="container-x flex flex-col gap-3 py-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="font-semibold text-white">© {new Date().getFullYear()} {s.companyName}</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-6">
          <a href={telHref(s.phone)} className="inline-flex items-center gap-2 font-semibold text-white">
            <Phone className="h-4 w-4 text-aqua-400" aria-hidden />
            {s.phone}
          </a>
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-aqua-400" aria-hidden />
            {s.address}
          </span>
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 text-aqua-400" aria-hidden />
            {s.workingHours}
          </span>
        </div>
      </div>
    </footer>
  );
}
