import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PAGE_SIZE, ROUTES, SORT_LABELS } from '@/config';
import { useCategories, useDebounce, useQuery, useSeo } from '@/hooks';
import type { Paginated, ProductSort, ProductSummary } from '@/types';
import { cn } from '@/utils';
import { EmptyState, Pagination } from '@/components/ui';
import { ProductGrid } from '@/components/product/ProductGrid';
import NotFoundPage from './NotFoundPage';

const SORTS = Object.keys(SORT_LABELS) as ProductSort[];

export default function CatalogPage() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const { data: categories, loading: catLoading } = useCategories();
  const category = slug ? categories?.find((c) => c.slug === slug) : undefined;

  const q = params.get('q') ?? '';
  const sortParam = params.get('sort') as ProductSort | null;
  const sort: ProductSort = sortParam && SORTS.includes(sortParam) ? sortParam : 'newest';
  const page = Math.max(1, Number(params.get('page')) || 1);

  // local input state → debounced → URL (keeps typing smooth, avoids request per keystroke)
  const [term, setTerm] = useState(q);
  const debounced = useDebounce(term.trim(), 350);
  useEffect(() => setTerm(q), [q]);

  const update = (patch: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (resetPage) next.delete('page');
    setParams(next, { replace: !('page' in patch) });
  };

  useEffect(() => {
    if (debounced !== q) update({ q: debounced || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const waitingForCategory = !!slug && !category;
  const key = waitingForCategory
    ? null
    : `products:${JSON.stringify({ c: category?.id, q, sort, page })}`;
  const { data, loading, error, refetch } = useQuery<Paginated<ProductSummary>>(key, (api) =>
    api.products.list({ categoryId: category?.id, search: q || undefined, sort, page, pageSize: PAGE_SIZE }),
  );

  const title = category ? category.name : q ? `ძებნა: „${q}“` : 'ყველა პროდუქცია';
  useSeo({
    title: category ? `${category.name} — ფასები და მოდელები` : 'DM Service Georgia — ტუმბოები, ძრავები, სერვისი ბათუმში',
    description: category
      ? `${category.name}: ${category.description}. იხილეთ მოდელები, ტექნიკური მახასიათებლები და შეუკვეთეთ WhatsApp-ით.`
      : 'ტუმბოები, ჭაბურღილის ძრავები, საკისრები, ელექტრო აღჭურვილობა და სარწყავი სისტემები — სრული კატალოგი ტექნიკური მახასიათებლებით.',
    image: category?.image,
    noindex: !!q,
    canonicalPath: category ? ROUTES.category(category.slug) : ROUTES.products,
    jsonLd: category
      ? {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'პროდუქცია', item: '/' },
            { '@type': 'ListItem', position: 2, name: category.name },
          ],
        }
      : undefined,
  });

  if (slug && !catLoading && categories && !category) return <NotFoundPage />;

  const hasFilters = !!q;
  const changePage = (p: number) => {
    update({ page: String(p) }, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pb-16">
      <div className="container-x mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Sidebar */}
        <aside className="hidden lg:block" aria-label="კატეგორიები">
          <div className="sticky top-24 space-y-1 rounded-2xl bg-white p-3 shadow-card ring-1 ring-slate-900/5">
            <Link
              to={{ pathname: ROUTES.products, search: q ? `?q=${encodeURIComponent(q)}` : '' }}
              className={cn('flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold', !slug ? 'bg-navy-900 text-white' : 'text-slate-700 hover:bg-slate-50')}
            >
              ყველა პროდუქცია
            </Link>
            {categories?.map((c) => (
              <Link
                key={c.id}
                to={ROUTES.category(c.slug)}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium',
                  c.slug === slug ? 'bg-navy-900 text-white' : 'text-slate-700 hover:bg-slate-50',
                )}
              >
                {c.name}
                <span className={cn('shrink-0 text-xs', c.slug === slug ? 'text-navy-200' : 'text-slate-400')}>{c.productCount}</span>
              </Link>
            ))}
          </div>
        </aside>

        <div className="min-w-0">
          {/* Mobile category chips */}
          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden" role="navigation" aria-label="კატეგორიები">
            <Link to={ROUTES.products} className={cn('shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1', !slug ? 'bg-navy-900 text-white ring-navy-900' : 'bg-white text-slate-700 ring-slate-200')}>
              ყველა
            </Link>
            {categories?.map((c) => (
              <Link
                key={c.id}
                to={ROUTES.category(c.slug)}
                className={cn('shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1', c.slug === slug ? 'bg-navy-900 text-white ring-navy-900' : 'bg-white text-slate-700 ring-slate-200')}
              >
                {c.name}
              </Link>
            ))}
          </div>

          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <h1 className="flex-1 text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              {title}
              <span className="ml-2 align-middle text-sm font-medium text-slate-500" aria-live="polite">
                {data ? `${data.total}` : ''}
              </span>
            </h1>
            <div className="flex gap-2">
              <div className="relative flex-1 sm:w-64 sm:flex-none">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
                <label htmlFor="cat-search" className="sr-only">ძებნა</label>
                <input
                  id="cat-search"
                  type="search"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="ძებნა…"
                  className="input pl-10"
                />
                {hasFilters && (
                  <button type="button" onClick={() => { setTerm(''); update({ q: null }); }} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="ძებნის გასუფთავება">
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </div>
              <label className="sr-only" htmlFor="cat-sort">სორტირება</label>
              <select id="cat-sort" value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? null : e.target.value })} className="input w-auto pr-8">
                {SORTS.map((s) => (
                  <option key={s} value={s}>{SORT_LABELS[s]}</option>
                ))}
              </select>
            </div>
          </div>

          {error ? (
            <EmptyState title="მონაცემები ვერ ჩაიტვირთა" text={error} action={<button className="btn-primary" onClick={refetch}>თავიდან ცდა</button>} />
          ) : data && data.items.length === 0 && !loading ? (
            <EmptyState
              title="პროდუქტი ვერ მოიძებნა"
              text="სცადეთ სხვა სიტყვა ან დაგვიკავშირდით — მოვიძიებთ შეკვეთით."
              action={<Link to={ROUTES.products} className="btn-primary">ყველა პროდუქტი</Link>}
            />
          ) : (
            <>
              <h2 className="sr-only">პროდუქცია</h2>
              <ProductGrid items={data?.items} loading={loading || waitingForCategory} skeletonCount={PAGE_SIZE} className="xl:grid-cols-3 2xl:grid-cols-4" priorityCount={2} />
            </>
          )}

          {data && <Pagination className="mt-10" page={data.page} totalPages={data.totalPages} onChange={changePage} />}
        </div>
      </div>
    </div>
  );
}
