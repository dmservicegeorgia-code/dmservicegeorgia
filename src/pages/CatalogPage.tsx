import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PAGE_SIZE, ROUTES, SITE_URL, SORT_LABELS } from '@/config';
import { categoryText, searchTerm, useI18n } from '@/i18n';
import { useCategories, useDebounce, useQuery, useSeo, useSettings } from '@/hooks';
import { breadcrumbLd, categoryMeta, collectionLd, homeMeta, storeLd, websiteLd } from '@/seo/shared';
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
  const { t, to, lang } = useI18n();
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
    : `products:${JSON.stringify({ c: category?.id, q: searchTerm(q, lang), sort, page })}`;
  const { data, loading, error, refetch } = useQuery<Paginated<ProductSummary>>(key, (api) =>
    api.products.list({ categoryId: category?.id, search: searchTerm(q, lang) || undefined, sort, page, pageSize: PAGE_SIZE }),
  );

  const catName = (c: { slug: string; name: string; description?: string }) => categoryText(c, lang).name;
  const title = category ? catName(category) : q ? t('searchFor', { q }) : t('allProducts');
  const settings = useSettings();
  const meta = category ? categoryMeta(category, lang) : homeMeta(lang);
  useSeo({
    title: q ? t('searchFor', { q }) : meta.title,
    description: meta.description,
    image: category?.image,
    noindex: !!q,
    canonicalPath: category ? ROUTES.category(category.slug) : ROUTES.products,
    jsonLd: category
      ? [
          collectionLd(category, meta, data?.items ?? [], SITE_URL, ROUTES.product, lang),
          breadcrumbLd(
            [
              { name: t('products'), path: to(ROUTES.products) },
              { name: catName(category), path: to(ROUTES.category(category.slug)) },
            ],
            SITE_URL,
          ),
        ]
      : [storeLd(settings, SITE_URL, lang), websiteLd(settings, SITE_URL, lang)],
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
        <aside className="hidden lg:block" aria-label={t('categories')}>
          <div className="sticky top-24 space-y-1 rounded-2xl bg-white/80 p-3 shadow-card ring-1 ring-navy-900/5 backdrop-blur">
            <Link
              to={{ pathname: to(ROUTES.products), search: q ? `?q=${encodeURIComponent(q)}` : '' }}
              className={cn('flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold', !slug ? 'bg-navy-800 text-white' : 'text-slate-700 hover:bg-slate-50')}
            >
              {t('allProducts')}
            </Link>
            {categories?.map((c) => (
              <Link
                key={c.id}
                to={to(ROUTES.category(c.slug))}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium',
                  c.slug === slug ? 'bg-navy-800 text-white' : 'text-slate-700 hover:bg-slate-50',
                )}
              >
                {catName(c)}
                <span className={cn('shrink-0 text-xs', c.slug === slug ? 'text-aqua-300' : 'text-slate-500')}>{c.productCount}</span>
              </Link>
            ))}
          </div>
        </aside>

        <div className="min-w-0">
          {/* Mobile category chips */}
          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden" role="navigation" aria-label={t('categories')}>
            <Link to={to(ROUTES.products)} className={cn('shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1', !slug ? 'bg-navy-800 text-white ring-navy-800' : 'bg-white text-slate-700 ring-slate-200')}>
              {t('all')}
            </Link>
            {categories?.map((c) => (
              <Link
                key={c.id}
                to={to(ROUTES.category(c.slug))}
                className={cn('shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1', c.slug === slug ? 'bg-navy-800 text-white ring-navy-800' : 'bg-white text-slate-700 ring-slate-200')}
              >
                {catName(c)}
              </Link>
            ))}
          </div>

          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <h1 className="flex-1 text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              {title}
              <span className="ml-2 align-middle text-sm font-medium text-slate-700" aria-live="polite">
                {data ? `${data.total}` : ''}
              </span>
            </h1>
            <div className="flex gap-2">
              <div className="relative flex-1 sm:w-64 sm:flex-none">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
                <label htmlFor="cat-search" className="sr-only">{t('search')}</label>
                <input
                  id="cat-search"
                  type="search"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="input pl-10"
                />
                {hasFilters && (
                  <button type="button" onClick={() => { setTerm(''); update({ q: null }); }} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label={t('clearSearch')}>
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </div>
              <label className="sr-only" htmlFor="cat-sort">{t('sort')}</label>
              <select id="cat-sort" value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? null : e.target.value })} className="input w-auto pr-8">
                {SORTS.map((s) => (
                  <option key={s} value={s}>{t(`sort_${s}`)}</option>
                ))}
              </select>
            </div>
          </div>

          {error ? (
            <EmptyState title={t('loadFailed')} text={error} action={<button className="btn-primary" onClick={refetch}>{t('retry')}</button>} />
          ) : data && data.items.length === 0 && !loading ? (
            <EmptyState
              title={t('noResults')}
              text={t('noResultsText')}
              action={<Link to={to(ROUTES.products)} className="btn-primary">{t('allProducts')}</Link>}
            />
          ) : (
            <>
              <h2 className="sr-only">{t('products')}</h2>
              <ProductGrid items={data?.items} loading={loading || waitingForCategory} skeletonCount={PAGE_SIZE} className="xl:grid-cols-3 2xl:grid-cols-4" priorityCount={2} />
            </>
          )}

          {data && <Pagination className="mt-10" page={data.page} totalPages={data.totalPages} onChange={changePage} />}
        </div>
      </div>
    </div>
  );
}
