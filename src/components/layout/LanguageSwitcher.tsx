import { useEffect, useState } from 'react';
import { cn } from '@/utils';
import { currentLang, initTranslation, LANGS, setLang, type Lang } from './translate';

/** Small inline SVG flags: emoji flags don't render on Windows. */
function Flag({ lang }: { lang: Lang }) {
  const cls = 'h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-black/10';
  if (lang === 'ka')
    return (
      <svg viewBox="0 0 30 20" className={cls} aria-hidden>
        <rect width="30" height="20" fill="#fff" />
        <path d="M13 0h4v20h-4zM0 8h30v4H0z" fill="#e8112d" />
        <path d="M7 3.2h1v1.3h1.3v1H8v1.3H7V5.5H5.7v-1H7zM22 3.2h1v1.3h1.3v1H23v1.3h-1V5.5h-1.3v-1H22zM7 13.2h1v1.3h1.3v1H8v1.3H7v-1.3H5.7v-1H7zM22 13.2h1v1.3h1.3v1H23v1.3h-1v-1.3h-1.3v-1H22z" fill="#e8112d" />
      </svg>
    );
  if (lang === 'ru')
    return (
      <svg viewBox="0 0 30 20" className={cls} aria-hidden>
        <rect width="30" height="20" fill="#fff" />
        <rect y="6.67" width="30" height="6.67" fill="#0039a6" />
        <rect y="13.33" width="30" height="6.67" fill="#d52b1e" />
      </svg>
    );
  return (
    <svg viewBox="0 0 60 40" className={cls} aria-hidden>
      <clipPath id="uk-c"><rect width="60" height="40" /></clipPath>
      <g clipPath="url(#uk-c)">
        <rect width="60" height="40" fill="#012169" />
        <path d="M0 0l60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
        <path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" strokeWidth="3" />
        <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="12" />
        <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="7" />
      </g>
    </svg>
  );
}

const LABEL: Record<Lang, string> = { ka: 'GE', en: 'EN', ru: 'RU' };
const NAME: Record<Lang, string> = { ka: 'ქართული', en: 'English', ru: 'Русский' };

export function LanguageSwitcher({ className }: { className?: string }) {
  const [lang, setState] = useState<Lang>('ka');
  useEffect(() => {
    setState(currentLang());
    initTranslation();
  }, []);

  return (
    <div className={cn('notranslate flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5', className)} translate="no" role="group" aria-label="ენა / Language">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          title={NAME[l]}
          className={cn(
            'flex items-center gap-1 rounded-md px-1 py-1 text-xs font-bold transition sm:px-1.5',
            lang === l ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900',
          )}
        >
          <Flag lang={l} />
          <span className="hidden sm:inline">{LABEL[l]}</span>
        </button>
      ))}
    </div>
  );
}
