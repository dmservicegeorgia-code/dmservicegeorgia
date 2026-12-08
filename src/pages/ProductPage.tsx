import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Headset, ShieldCheck, Truck } from 'lucide-react';
import { ROUTES, SITE_URL } from '@/config';
import { useCategories, useQuery, useSeo } from '@/hooks';
import type { Product, ProductSummary } from '@/types';
import { formatPrice } from '@/utils';
import { breadcrumbLd, productLd, productMeta } from '@/seo/shared';
import { categoryText, productDescription, productName, productSpecs, useI18n } from '@/i18n';
import { track } from '@/analytics';
import { AvailabilityBadge, Breadcrumbs, EmptyState, SectionHeading, Skeleton } from '@/components/ui';
import { ProductGallery } from '@/components/product/ProductGallery';
import { SpecTable } from '@/components/product/SpecTable';
import { OrderActions } from '@/components/product/OrderActions';
import { ProductGrid } from '@/components/product/ProductGrid';
import NotFoundPage from './NotFoundPage';

function ProductSkeleton() {
  return (
    <div className="container-x grid gap-10 py-8 lg:grid-cols-2">
      <Skeleton className="aspect-square rounded-3xl" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function ProductPage() {
  const { slug = '' } = useParams();
  const { data: product, loading, error } = useQuery<Product | null>(`product:${slug}`, (api) => api.products.getBySlug(slug));
  const { data: categories } = useCategories();
  const { t, to, lang } = useI18n();
  const visible = product && product.published ? product : null;
  const category = visible ? categories?.find((c) => c.id === visible.categoryId) : undefined;
  const catName = category ? categoryText(category, lang).name : undefined;
  const name = visible ? productName(visible, lang, category?.slug) : '';
  const { data: related, loading: relLoading } = useQuery<ProductSummary[]>(
    visible ? `related:${visible.id}` : null,
    (api) => api.products.related(visible!, 4),
  );

  const url = `${SITE_URL}${to(ROUTES.product(slug))}`;
  const meta = visible ? productMeta(visible, lang, category?.slug) : null;
  useEffect(() => {
    if (visible && categories) track.viewItem(visible, name, catName, lang);
    // once per product and language, after categories are loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible?.id, lang, !!categories]);
  useSeo({
    title: meta?.title ?? t('product'),
    description: meta?.description,
    image: visible?.images[0]?.url,
    type: 'product',
    canonicalPath: ROUTES.product(slug),
    jsonLd: visible
      ? [
          productLd(visible, catName, SITE_URL, url, lang, category?.slug),
          breadcrumbLd(
            [
              { name: t('products'), path: to(ROUTES.products) },
              ...(category && catName ? [{ name: catName, path: to(ROUTES.category(category.slug)) }] : []),
              { name, path: to(ROUTES.product(visible.slug)) },
            ],
            SITE_URL,
          ),
        ]
      : undefined,
  });

  if (loading && !product) return <ProductSkeleton />;
  if (error) return <div className="container-x py-16"><EmptyState title={t('productLoadFailed')} text={error} /></div>;
  if (!visible) return <NotFoundPage />;

  const specs = productSpecs(visible.specs, lang);
  const rated = specs.filter((s) => s.group === 'rated');
  const technical = specs.filter((s) => s.group === 'technical');
  const price = formatPrice(visible.price);

  return (
    <div className="pb-20">
      <div className="container-x pt-6">
        <Breadcrumbs
          items={[
            ...(category && catName ? [{ label: catName, to: to(ROUTES.category(category.slug)) }] : []),
            { label: name },
          ]}
        />
      </div>

      <div className="container-x mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={visible.images} name={`${name} ${visible.model}`} />

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span translate="no" className="notranslate rounded-full bg-aqua-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-navy-800">{visible.brand}</span>
            <AvailabilityBadge value={visible.availability} />
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-navy-900 sm:text-[2rem]">{name}</h1>
          <p className="mt-2 text-slate-600">
            {t('model')}: <span className="font-semibold text-navy-900">{visible.model}</span>
            {category && (
              <>
                <span className="mx-2 text-slate-300">|</span>
                <Link to={to(ROUTES.category(category.slug))} className="font-medium text-navy-600 hover:underline">{catName}</Link>
              </>
            )}
          </p>

          <div className="mt-6 rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-900/5 sm:p-6">
            <div className="mb-5 flex items-end justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t('price')}</p>
                <p className={price ? 'mt-1 text-3xl font-extrabold text-navy-900' : 'mt-1 text-lg font-semibold text-slate-600'}>
                  {price ?? t('priceOnRequest')}
                </p>
              </div>
              {price && <p className="text-xs text-slate-500">{t('vatIncluded')}</p>}
            </div>
            <OrderActions name={name} model={visible.model} url={url} />
          </div>

          {rated.length > 0 && (
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {rated.slice(0, 6).map((s) => (
                <li key={s.id} className="rounded-xl bg-slate-100/80 px-3.5 py-3">
                  <p className="line-clamp-1 text-xs text-slate-600">{s.name}</p>
                  <p className="mt-0.5 font-bold text-navy-900">
                    {s.value} <span className="text-sm font-medium text-slate-600">{s.unit}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}

          <ul className="mt-6 grid grid-cols-2 gap-3 text-sm text-slate-600">
            {[
              [ShieldCheck, t('warranty')],
              [Truck, t('delivery')],
              [BadgeCheck, t('original')],
              [Headset, t('consultation')],
            ].map(([Icon, t]) => {
              const I = Icon as typeof ShieldCheck;
              return (
                <li key={t as string} className="flex items-center gap-2">
                  <I className="h-4 w-4 shrink-0 text-navy-500" aria-hidden />
                  {t as string}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="container-x mt-12 grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <section aria-labelledby="desc">
          <h2 id="desc" className="mb-4 text-xl font-bold text-navy-900">{t('description')}</h2>
          <div className="whitespace-pre-line rounded-2xl bg-white p-6 leading-relaxed text-slate-700 shadow-card ring-1 ring-slate-900/5">
            {productDescription(visible, lang, category?.slug)}
          </div>
        </section>
        <section aria-labelledby="specs" className="space-y-4">
          <h2 id="specs" className="text-xl font-bold text-navy-900">{t('specs')}</h2>
          <SpecTable title={t('ratedSpecs')} specs={rated} />
          <SpecTable title={t('specs')} specs={technical} />
        </section>
      </div>

      {(relLoading || (related && related.length > 0)) && (
        <section aria-labelledby="related" className="container-x mt-16">
          <SectionHeading
            id="related"
            eyebrow={t('relatedEyebrow')}
            title={t('related')}
            action={
              category && (
                <Link to={to(ROUTES.category(category.slug))} className="btn-ghost">
                  {catName} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )
            }
          />
          <ProductGrid items={related} loading={relLoading} skeletonCount={4} />
        </section>
      )}
    </div>
  );
}
