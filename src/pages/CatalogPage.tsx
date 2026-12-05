import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { AVAILABILITY_LABELS, PAGE_SIZE, ROUTES, SORT_LABELS } from '@/config';
import { useCategories, useDebounce, useQuery, useSeo } from '@/hooks';
import type { Availability, Paginated, ProductSort, ProductSummary } from '@/types';
import { cn } from '@/utils';
import { Breadcrumbs, EmptyState, Pagination } from '@/components/ui';
import { ProductGrid } from '@/components/product/ProductGrid';
import NotFoundPage from './NotFoundPage';

const SORTS = Object.keys(SORT_LABELS) as ProductSort[];
const AVAILS = Object.keys(AVAILABILITY_LABELS) as Availability[];

export default function CatalogPage() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const { data: categories, loading: catLoading } = useCategories();
  const category = slug ? categories?.find((c) => c.slug === slug) : undefined;

  const q = params.get('q') ?? '';
  const sortParam = params.get('sort') as ProductSort | null;
  const sort: ProductSort = sortParam && SORTS.includes(sortParam) ? sortParam : 'newest';
  const availParam = params.get('stock') as Availability | null;
  const availability = availParam && AVAILS.includes(availParam) ? availParam : undefined;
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
    : `products:${JSON.stringify({ c: category?.id, q, sort, availability, page })}`;
  const { data, loading, error, refetch } = useQuery<Paginated<ProductSummary>>(key, (api) =>
    api.products.list({ categoryId: category?.id, search: q || undefined, sort, availability, page, pageSize: PAGE_SIZE }),
  );

  const title = category ? category.name : q ? `ძებნა: „${q}“` : 'პროდუქციის კატალოგი';
  useSeo({
    title: category ? `${category.name} — ფასები და მოდელები` : 'პროდუქციის კატალოგი',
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
            { '@type': 'ListItem', position: 1, name: 'მთავარი', item: '/' },
            { '@type': 'ListItem', position: 2, name: 'კატალოგი', item: ROUTES.products },
            { '@type': 'ListItem', position: 3, name: category.name },
          ],
        }
      : undefined,
  });

  if (slug && !catLoading && categories && !category) return <NotFoundPage />;

  const hasFilters = !!(q || availability);
  const changePage = (p: number) => {
    update({ page: String(p) }, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pb-20">
      <div className="border-b border-slate-200 bg-white">
        <div className="container-x py-6 sm:py-8">
          <Breadcrumbs
            items={category ? [{ label: 'კატალოგი', to: ROUTES.products }, { label: category.name }] : [{ label: 'კატალოგი' }]}
          />
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{title}</h1>
          {category && <p className="mt-1 max-w-2xl text-slate-600">{category.description}</p>}
        </div>
      </div>

      <div className="container-x mt-6 grid gap-8 lg:grid-cols-[250px_1fr]">
        {/* Sidebar */}
        <aside className="hidden lg:block" aria-label="კატეგორიები">
          <div className="sticky top-32 space-y-1 rounded-2xl bg-white p-3 shadow-card ring-1 ring-slate-900/5">
            <Link
              to={{ pathname: ROUTES.products, search: q ? `?q=${encodeURIComponent(q)}` : '' }}
              className={cn('flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold', !slug ? 'bg-navy-900 text-white' : 'text-slate-700 hover:bg-slate-50')}
            >
              ყველა პროდუქტი
            </Link>
            {categories?.map((c) => (
              <Link
                key={c.id}
                to={ROUTES.category(c.slug)}
                className={cn(
                  'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium',
                  c.slug === slug ? 'bg-navy-900 text-white' : 'text-slate-700 hover:bg-slate-50',
                )}
              >
                {c.name}
                <span className={cn('text-xs', c.slug === slug ? 'text-navy-200' : 'text-slate-400')}>{c.productCount}</span>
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

          {/* Toolbar */}
          <div className="mb-5 flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-card ring-1 ring-slate-900/5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <label htmlFor="cat-search" className="sr-only">ძებნა კატალოგში</label>
              <input
                id="cat-search"
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="სახელი, მოდელი ან ბრენდი…"
                className="input pl-10"
              />
            </div>
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="cat-stock">მარაგი</label>
              <select
                id="cat-stock"
                value={availability ?? ''}
                onChange={(e) => update({ stock: e.target.value || null })}
                className="input w-auto pr-8"
              >
                <option value="">ყველა სტატუსი</option>
                {AVAILS.map((a) => (
                  <option key={a} value={a}>{AVAILABILITY_LABELS[a]}</option>
                ))}
              </select>
              <label className="sr-only" htmlFor="cat-sort">სორტირება</label>
              <select id="cat-sort" value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? null : e.target.value })} className="input w-auto pr-8">
                {SORTS.map((s) => (
                  <option key={s} value={s}>{SORT_LABELS[s]}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4 flex min-h-6 flex-wrap items-center gap-2 text-sm text-slate-500">
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            <span aria-live="polite">{data ? `ნაპოვნია ${data.total} პროდუქტი` : 'იტვირთება…'}</span>
            {hasFilters && (
              <button type="button" onClick={() => { setTerm(''); update({ q: null, stock: null }); }} className="ml-2 inline-flex items-center gap-1 rounded-full bg-slate-200/70 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                <X className="h-3 w-3" aria-hidden /> ფილტრის გასუფთავება
              </button>
            )}
          </div>

          {error ? (
            <EmptyState title="მონაცემები ვერ ჩაიტვირთა" text={error} action={<button className="btn-primary" onClick={refetch}>თავიდან ცდა</button>} />
          ) : data && data.items.length === 0 && !loading ? (
            <EmptyState
              title="პროდუქტი ვერ მოიძებნა"
              text="სცადეთ სხვა საძიებო სიტყვა ან შეცვალეთ ფილტრი. ასევე შეგიძლიათ დაგვიკავშირდეთ — მოვიძიებთ შეკვეთით."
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
