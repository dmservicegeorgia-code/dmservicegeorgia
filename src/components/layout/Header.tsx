import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Clock, Mail, MapPin, Menu, Phone, Search, X } from 'lucide-react';
import { ROUTES } from '@/config';
import { useCategories, useSettings } from '@/hooks';
import { cn, telHref } from '@/utils';
import { Logo } from './Logo';
import { SearchBox } from './SearchBox';

const NAV = [
  { to: ROUTES.home, label: 'მთავარი', end: true },
  { to: ROUTES.products, label: 'კატალოგი' },
  { to: ROUTES.about, label: 'ჩვენ შესახებ' },
  { to: ROUTES.contact, label: 'კონტაქტი' },
];

export function Header() {
  const s = useSettings();
  const { data: categories } = useCategories();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setCatOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const navLink = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
      isActive ? 'text-navy-900 after:absolute after:inset-x-3 after:-bottom-[17px] after:h-0.5 after:bg-aqua-500' : 'text-slate-600 hover:text-navy-900',
    );

  return (
    <header className="sticky top-0 z-40">
      {/* Top contact bar */}
      <div className="hidden bg-navy-950 text-[13px] text-navy-200 md:block">
        <div className="container-x flex h-9 items-center justify-between">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-aqua-400" aria-hidden />
              {s.address}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-aqua-400" aria-hidden />
              {s.workingHours}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a href={`mailto:${s.email}`} className="inline-flex items-center gap-1.5 hover:text-white">
              <Mail className="h-3.5 w-3.5 text-aqua-400" aria-hidden />
              {s.email}
            </a>
            <a href={telHref(s.phone)} className="inline-flex items-center gap-1.5 font-semibold text-white">
              <Phone className="h-3.5 w-3.5 text-aqua-400" aria-hidden />
              {s.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container-x flex h-16 items-center gap-4 lg:h-[72px]">
          <Logo className="shrink-0" />

          <nav aria-label="მთავარი მენიუ" className="ml-4 hidden items-center gap-0.5 lg:flex xl:ml-6">
            {NAV.slice(0, 1).map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={navLink}>
                {n.label}
              </NavLink>
            ))}
            <div className="relative" onMouseLeave={() => setCatOpen(false)}>
              <button
                type="button"
                className={cn(
                  'inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                  pathname.startsWith('/category') ? 'text-navy-900' : 'text-slate-600 hover:text-navy-900',
                )}
                aria-expanded={catOpen}
                aria-haspopup="true"
                onClick={() => setCatOpen((v) => !v)}
                onMouseEnter={() => setCatOpen(true)}
              >
                კატეგორიები
                <ChevronDown className={cn('h-4 w-4 transition', catOpen && 'rotate-180')} aria-hidden />
              </button>
              {catOpen && (
                <div className="absolute left-0 top-full z-50 pt-2">
                  <ul className="grid w-[520px] grid-cols-2 gap-1 rounded-2xl bg-white p-2 shadow-lift ring-1 ring-slate-900/10">
                    {categories?.map((c) => (
                      <li key={c.id}>
                        <Link to={ROUTES.category(c.slug)} className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50">
                          <img src={c.image} alt="" width={44} height={44} className="h-11 w-11 rounded-lg bg-slate-100" />
                          <span>
                            <span className="block text-sm font-semibold text-navy-900">{c.name}</span>
                            <span className="block text-xs text-slate-500">{c.productCount} პროდუქტი</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {NAV.slice(1).map((n) => (
              <NavLink key={n.to} to={n.to} className={navLink}>
                {n.label}
              </NavLink>
            ))}
          </nav>

          <SearchBox className="ml-auto hidden w-full min-w-0 max-w-sm md:block" />

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-xl text-navy-800 hover:bg-slate-100 md:hidden"
              aria-label="ძებნა"
              onClick={() => setSearchOpen((v) => !v)}
            >
              <Search className="h-5 w-5" />
            </button>
            <a href={telHref(s.phone)} className="btn-primary hidden h-11 whitespace-nowrap 2xl:inline-flex">
              <Phone className="h-4 w-4" aria-hidden />
              დაგვირეკეთ
            </a>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-xl text-navy-800 hover:bg-slate-100 lg:hidden"
              aria-label={menuOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="container-x pb-3 md:hidden">
            <SearchBox autoFocus onNavigate={() => setSearchOpen(false)} />
          </div>
        )}
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 top-16 z-40 overflow-y-auto bg-white lg:hidden">
          <nav aria-label="მობილური მენიუ" className="container-x space-y-1 py-4">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  cn('block rounded-xl px-4 py-3 text-base font-semibold', isActive ? 'bg-navy-50 text-navy-900' : 'text-slate-700')
                }
              >
                {n.label}
              </NavLink>
            ))}
            <p className="px-4 pb-1 pt-4 text-xs font-bold uppercase tracking-wider text-slate-400">კატეგორიები</p>
            <ul className="grid grid-cols-2 gap-2">
              {categories?.map((c) => (
                <li key={c.id}>
                  <Link to={ROUTES.category(c.slug)} className="flex items-center gap-2 rounded-xl bg-slate-50 p-2 text-sm font-medium text-navy-900">
                    <img src={c.image} alt="" width={36} height={36} className="h-9 w-9 rounded-lg" />
                    <span className="line-clamp-2">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-2 rounded-2xl bg-navy-950 p-4 text-sm text-navy-100">
              <a href={telHref(s.phone)} className="flex items-center gap-2 text-base font-semibold text-white">
                <Phone className="h-4 w-4 text-aqua-400" aria-hidden />
                {s.phone}
              </a>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-aqua-400" aria-hidden />
                {s.address}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-aqua-400" aria-hidden />
                {s.workingHours}
              </p>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
