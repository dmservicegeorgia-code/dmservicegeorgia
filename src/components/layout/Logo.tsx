import { Link } from 'react-router-dom';
import { useSettings } from '@/hooks';
import { cn } from '@/utils';
import { tx, useI18n } from '@/i18n';

/** DM brand mark — vector redraw of the company logo (indigo, white swooshes, yellow DM). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <rect width="100" height="100" rx="22" fill="#2b2a8c" />
      <g fill="#e6e8f0">
        <path d="M17.8 29.9 A38 38 0 0 1 87.6 44.7 A43.5 43.5 0 0 0 17.8 29.9 Z" />
        <path d="M61.6 21.3 A31 31 0 0 1 78.7 38.4 A60 60 0 0 0 61.6 21.3 Z" />
        <path d="M11.0 48.6 A39 39 0 0 0 58.1 88.1 A60 60 0 0 1 11.0 48.6 Z" />
      </g>
        <g fill="#dede2e" transform="translate(5 0) skewX(-12)">
        <path fillRule="evenodd" d="M19 38 H39 Q54 38 54 52 Q54 66 39 66 H19 Z M29 45.5 H37.5 Q44 45.5 44 52 Q44 58.5 37.5 58.5 H29 Z" />
        <path d="M56 66 L58 38 H67 L73.5 52 L80 38 H89 L91 66 H82 L81 51.5 L76 62 H71 L66 51.5 L65 66 Z" />
      </g>
    </svg>
  );
}

export function Logo({ light, className }: { light?: boolean; className?: string }) {
  const s = useSettings();
  const { to, lang } = useI18n();
  return (
    <Link to={to('/')} className={cn('flex min-w-0 items-center gap-2.5', className)}>
      {s.logoUrl ? (
        <img src={s.logoUrl} alt={s.companyName} width={160} height={40} className="h-10 w-auto max-w-full object-contain" />
      ) : (
        <>
          <LogoMark className="h-10 w-10 shrink-0" />
          <span className="min-w-0 leading-tight">
            <span translate="no" className={cn('notranslate line-clamp-2 text-[15px] font-extrabold tracking-tight sm:truncate', light ? 'text-white' : 'text-navy-900')}>
              {s.companyName}
            </span>
            <span className={cn('hidden truncate text-[11px] font-medium sm:block', light ? 'text-navy-200' : 'text-slate-500')}>
              {tx(s.companyTagline, lang)}
            </span>
          </span>
        </>
      )}
    </Link>
  );
}
