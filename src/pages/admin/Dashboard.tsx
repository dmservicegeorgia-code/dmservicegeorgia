import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, FolderTree, Package, PackageX, PlusCircle, Settings, Star } from 'lucide-react';
import { useQuery } from '@/hooks';
import type { DashboardStats } from '@/types';
import { formatDate } from '@/utils';
import { AvailabilityBadge, Skeleton } from '@/components/ui';
import { PageHeader, Panel } from '@/components/admin/fields';

export default function Dashboard() {
  const { data, loading, error } = useQuery<DashboardStats>('admin:stats', (api) => api.stats.dashboard());

  const cards = data
    ? [
        { label: 'სულ პროდუქტი', value: data.totalProducts, icon: Package, tone: 'bg-navy-50 text-navy-700' },
        { label: 'გამოქვეყნებული', value: data.published, icon: Eye, tone: 'bg-emerald-50 text-emerald-700' },
        { label: 'დამალული', value: data.hidden, icon: EyeOff, tone: 'bg-slate-100 text-slate-600' },
        { label: 'რჩეული', value: data.featured, icon: Star, tone: 'bg-amber-50 text-amber-700' },
        { label: 'ამოწურული', value: data.outOfStock, icon: PackageX, tone: 'bg-red-50 text-red-700' },
        { label: 'კატეგორია', value: data.categories, icon: FolderTree, tone: 'bg-aqua-50 text-navy-600' },
      ]
    : [];
  const max = Math.max(1, ...(data?.byCategory.map((c) => c.count) ?? [1]));

  return (
    <div>
      <PageHeader
        title="მოგესალმებით 👋"
        description="კატალოგის მოკლე მიმოხილვა"
        actions={
          <Link to="/admin/products/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" aria-hidden /> ახალი პროდუქტი
          </Link>
        }
      />
      {error && <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {loading && !data
          ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
          : cards.map((c) => (
              <div key={c.label} className="card p-4">
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${c.tone}`}>
                  <c.icon className="h-5 w-5" aria-hidden />
                </span>
                <p className="mt-3 text-2xl font-extrabold text-navy-900">{c.value}</p>
                <p className="text-xs font-medium text-slate-500">{c.label}</p>
              </div>
            ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <Panel title="პროდუქტები კატეგორიების მიხედვით">
          <ul className="space-y-3">
            {data?.byCategory.map((c) => (
              <li key={c.categoryId}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">{c.name}</span>
                  <span className="font-semibold text-navy-900">{c.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-aqua-500 to-navy-600" style={{ width: `${(c.count / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="ბოლოს განახლებული"
          actions={
            <Link to="/admin/products" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600">
              ყველა <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          }
        >
          <ul className="-mx-2 divide-y divide-slate-100">
            {data?.recent.map((p) => (
              <li key={p.id}>
                <Link to={`/admin/products/${p.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-slate-50">
                  {p.image ? (
                    <img src={p.image.thumb} alt="" width={44} height={44} className="h-11 w-11 rounded-lg bg-slate-100 object-cover" />
                  ) : (
                    <span className="h-11 w-11 rounded-lg bg-slate-100" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-navy-900">{p.name}</span>
                    <span className="block text-xs text-slate-500">
                      {p.model} · {formatDate(p.createdAt)}
                    </span>
                  </span>
                  <AvailabilityBadge value={p.availability} className="hidden sm:inline-flex" />
                  {!p.published && <EyeOff className="h-4 w-4 text-slate-400" aria-label="დამალული" />}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { to: '/admin/products/new', icon: PlusCircle, title: 'პროდუქტის დამატება', text: 'სურათები, მახასიათებლები, ფასი' },
          { to: '/admin/categories', icon: FolderTree, title: 'კატეგორიების მართვა', text: 'დამატება, რედაქტირება, თანმიმდევრობა' },
          { to: '/admin/settings', icon: Settings, title: 'კონტაქტები და მთავარი გვერდი', text: 'ტელეფონი, WhatsApp, ბანერი, ლოგო' },
        ].map((a) => (
          <Link key={a.to} to={a.to} className="card group flex items-center gap-4 p-5 transition hover:shadow-lift">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-900 text-aqua-400">
              <a.icon className="h-5 w-5" aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block font-semibold text-navy-900">{a.title}</span>
              <span className="block text-xs text-slate-500">{a.text}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        ))}
      </div>
    </div>
  );
}
