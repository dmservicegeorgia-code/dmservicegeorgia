import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { ExternalLink, FolderTree, LayoutDashboard, LogOut, Menu, Package, PlusCircle, Settings, X } from 'lucide-react';
import { DATA_SOURCE, ROUTES } from '@/config';
import { invalidate } from '@/services';
import { useSeo } from '@/hooks';
import { cn } from '@/utils';
import { LogoMark } from '@/components/layout/Logo';
import { PageLoader } from '@/components/layout/PageLoader';
import { FeedbackProvider } from '@/components/admin/feedback';

const Dashboard = lazy(() => import('./Dashboard'));
const ProductsList = lazy(() => import('./ProductsList'));
const ProductForm = lazy(() => import('./ProductForm'));
const Categories = lazy(() => import('./Categories'));
const SettingsPage = lazy(() => import('./SettingsPage'));
const AdminLogin = lazy(() => import('./AdminLogin'));

const NAV = [
  { to: '/admin', label: 'დაფა', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'პროდუქტები', icon: Package },
  { to: '/admin/categories', label: 'კატეგორიები', icon: FolderTree },
  { to: '/admin/settings', label: 'პარამეტრები', icon: Settings },
];

function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useSeo({ title: 'ადმინ პანელი', noindex: true });

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/admin" className="flex items-center gap-2.5 px-5 py-5">
        <LogoMark className="h-9 w-9" />
        <span>
          <span className="block text-sm font-extrabold text-white">DM Service</span>
          <span className="block text-[11px] text-navy-300">მართვის პანელი</span>
        </span>
      </Link>
      <Link to="/admin/products/new" className="btn-aqua mx-4 mb-4">
        <PlusCircle className="h-4 w-4" aria-hidden />
        პროდუქტის დამატება
      </Link>
      <nav aria-label="ადმინის მენიუ" className="flex-1 space-y-1 px-3">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                isActive ? 'bg-white/10 text-white' : 'text-navy-200 hover:bg-white/5 hover:text-white',
              )
            }
          >
            <n.icon className="h-[18px] w-[18px]" aria-hidden />
            {n.label}
          </NavLink>
        ))}
      </nav>
      {DATA_SOURCE === 'mock' ? (
        <div className="m-4 rounded-xl bg-white/5 p-3 text-xs text-navy-300 ring-1 ring-inset ring-white/10">
          <p className="font-semibold text-amber-300">დემო რეჟიმი</p>
          <p className="mt-1">მონაცემები ინახება მხოლოდ ამ ბრაუზერში.</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => import('@/services/supabase/auth').then((m) => m.signOut())}
          className="mx-4 mb-1 mt-4 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-navy-200 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          გასვლა
        </button>
      )}
      <a href={ROUTES.home} target="_blank" rel="noopener noreferrer" className="mx-4 mb-5 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-navy-200 hover:bg-white/5 hover:text-white">
        <ExternalLink className="h-4 w-4" aria-hidden />
        საიტის ნახვა
      </a>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-navy-950 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 animate-fade-up bg-navy-950">{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
          <button type="button" className="rounded-lg p-2 hover:bg-slate-100" onClick={() => setOpen((v) => !v)} aria-label="მენიუ">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="font-bold text-navy-900">მართვის პანელი</span>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

/** With Supabase, the admin panel requires a signed-in admin (RLS enforces it server-side too). */
function AuthGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'out' | 'in'>(DATA_SOURCE === 'supabase' ? 'loading' : 'in');
  useEffect(() => {
    if (DATA_SOURCE !== 'supabase') return;
    let unsub: (() => void) | undefined;
    let alive = true;
    import('@/services/supabase/auth').then(async (m) => {
      const s = await m.getSession();
      if (alive) setState(s ? 'in' : 'out');
      unsub = await m.onAuthChange((sess) => {
        invalidate(); // drop cached reads made with the previous session
        setState(sess ? 'in' : 'out');
      });
    });
    return () => {
      alive = false;
      unsub?.();
    };
  }, []);
  if (state === 'loading') return <PageLoader />;
  if (state === 'out') {
    return (
      <Suspense fallback={<PageLoader />}>
        <AdminLogin />
      </Suspense>
    );
  }
  return <>{children}</>;
}

export default function AdminApp() {
  return (
    <AuthGate>
      <FeedbackProvider>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<ProductsList />} />
            <Route path="products/new" element={<ProductForm />} />
            <Route path="products/:id" element={<ProductForm />} />
            <Route path="categories" element={<Categories />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<p className="text-slate-500">გვერდი ვერ მოიძებნა</p>} />
          </Route>
        </Routes>
      </FeedbackProvider>
    </AuthGate>
  );
}
