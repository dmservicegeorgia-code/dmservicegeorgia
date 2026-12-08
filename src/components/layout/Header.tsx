import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, Phone, X } from 'lucide-react';
import { ROUTES } from '@/config';
import { useI18n } from '@/i18n';
import { useSettings } from '@/hooks';
import { cn, phonesOf, telHref } from '@/utils';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';

const NAV = [
  { path: ROUTES.products, label: 'products', end: true },
  { path: ROUTES.service, label: 'service' },
  { path: ROUTES.contact, label: 'contact' },
];

export function Header() {
  const s = useSettings();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { t, to, path } = useI18n();

  useEffect(() => setOpen(false), [pathname]);

  // Product pages and category pages belong to "Products".
  const productsActive = path === '/' || path.startsWith('/products') || path.startsWith('/category');
  const isActive = (p: string, active: boolean) => (p === ROUTES.products ? productsActive : active);

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/75 shadow-[0_1px_0_rgba(33,31,107,.06)] backdrop-blur-xl">
      <div className="container-x flex h-16 items-center gap-2 sm:gap-4">
        <Logo className="min-w-0 flex-1 md:flex-none" />

        <nav aria-label={t('mainMenu')} className="ml-auto hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.path}
              to={to(n.path)}
              end={n.end}
              className={({ isActive: a }) =>
                cn(
                  'whitespace-nowrap rounded-lg px-3 py-2 text-[15px] font-semibold transition-colors',
                  isActive(n.path, a) ? 'bg-navy-800 text-white shadow-sm' : 'text-slate-600 hover:bg-white/70 hover:text-navy-900',
                )
              }
            >
              {t(n.label)}
            </NavLink>
          ))}
        </nav>

        <LanguageSwitcher className="shrink-0 md:ml-3" />

        <a href={telHref(s.phone)} className="btn-aqua notranslate hidden h-10 whitespace-nowrap px-4 lg:inline-flex" translate="no">
          <Phone className="h-4 w-4" aria-hidden />
          {s.phone}
        </a>

        <button
          type="button"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-navy-800 hover:bg-slate-100 md:hidden"
          aria-label={open ? t('closeMenu') : t('openMenu')}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav aria-label={t('mobileMenu')} className="container-x space-y-1 border-t border-navy-100/60 py-3 md:hidden">
          {NAV.map((n) => (
            <NavLink
              key={n.path}
              to={to(n.path)}
              end={n.end}
              className={({ isActive: a }) =>
                cn('block rounded-xl px-4 py-3 text-base font-semibold', isActive(n.path, a) ? 'bg-navy-800 text-white' : 'text-slate-700')
              }
            >
              {t(n.label)}
            </NavLink>
          ))}
          {phonesOf(s).map((p, i) => (
            <a key={p} href={telHref(p)} className={cn(i === 0 ? 'btn-primary mt-2' : 'btn-ghost', 'notranslate w-full py-3')} translate="no">
              <Phone className="h-4 w-4" aria-hidden />
              {p}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
