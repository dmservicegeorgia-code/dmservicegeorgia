import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Headset, ShieldCheck, Truck } from 'lucide-react';
import { ROUTES, SITE_URL } from '@/config';
import { useCategories, useQuery, useSeo } from '@/hooks';
import type { Product, ProductSummary } from '@/types';
import { absoluteUrl, formatPrice, truncate } from '@/utils';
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

const availabilitySchema: Record<Product['availability'], string> = {
  in_stock: 'https://schema.org/InStock',
  on_order: 'https://schema.org/PreOrder',
  out_of_stock: 'https://schema.org/OutOfStock',
};

export default function ProductPage() {
  const { slug = '' } = useParams();
  const { data: product, loading, error } = useQuery<Product | null>(`product:${slug}`, (api) => api.products.getBySlug(slug));
  const { data: categories } = useCategories();
  const visible = product && product.published ? product : null;
  const category = visible ? categories?.find((c) => c.id === visible.categoryId) : undefined;
  const { data: related, loading: relLoading } = useQuery<ProductSummary[]>(
    visible ? `related:${visible.id}` : null,
    (api) => api.products.related(visible!, 4),
  );

  const url = `${SITE_URL}${ROUTES.product(slug)}`;
  useSeo({
    title: visible ? `${visible.name} ${visible.model}` : 'პროდუქტი',
    description: visible ? truncate(`${visible.brand} ${visible.model} — ${visible.description}`, 160) : undefined,
    image: visible?.images[0]?.url,
    type: 'product',
    jsonLd: visible
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: visible.name,
            model: visible.model,
            sku: visible.model,
            brand: { '@type': 'Brand', name: visible.brand },
            description: visible.description,
            image: visible.images.map((i) => absoluteUrl(i.url)),
            category: category?.name,
            url,
            additionalProperty: visible.specs.map((s) => ({
              '@type': 'PropertyValue',
              name: s.name,
              value: s.value,
              ...(s.unit ? { unitText: s.unit } : {}),
            })),
            ...(visible.price !== null
              ? {
                  offers: {
                    '@type': 'Offer',
                    price: visible.price,
                    priceCurrency: 'GEL',
                    availability: availabilitySchema[visible.availability],
                    url,
                  },
                }
              : {}),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'მთავარი', item: SITE_URL },
              ...(category ? [{ '@type': 'ListItem', position: 2, name: category.name, item: `${SITE_URL}${ROUTES.category(category.slug)}` }] : []),
              { '@type': 'ListItem', position: category ? 3 : 2, name: visible.name },
            ],
          },
        ]
      : undefined,
  });

  if (loading && !product) return <ProductSkeleton />;
  if (error) return <div className="container-x py-16"><EmptyState title="პროდუქტი ვერ ჩაიტვირთა" text={error} /></div>;
  if (!visible) return <NotFoundPage />;

  const rated = visible.specs.filter((s) => s.group === 'rated');
  const technical = visible.specs.filter((s) => s.group === 'technical');
  const price = formatPrice(visible.price);

  return (
    <div className="pb-20">
      <div className="container-x pt-6">
        <Breadcrumbs
          items={[
            { label: 'კატალოგი', to: ROUTES.products },
            ...(category ? [{ label: category.name, to: ROUTES.category(category.slug) }] : []),
            { label: visible.name },
          ]}
        />
      </div>

      <div className="container-x mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={visible.images} name={`${visible.name} ${visible.model}`} />

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-aqua-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-aqua-800">{visible.brand}</span>
            <AvailabilityBadge value={visible.availability} />
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-navy-900 sm:text-[2rem]">{visible.name}</h1>
          <p className="mt-2 text-slate-600">
            მოდელი: <span className="font-semibold text-navy-900">{visible.model}</span>
            {category && (
              <>
                <span className="mx-2 text-slate-300">|</span>
                <Link to={ROUTES.category(category.slug)} className="font-medium text-aqua-700 hover:underline">{category.name}</Link>
              </>
            )}
          </p>

          <div className="mt-6 rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-900/5 sm:p-6">
            <div className="mb-5 flex items-end justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">ფასი</p>
                <p className={price ? 'mt-1 text-3xl font-extrabold text-navy-900' : 'mt-1 text-lg font-semibold text-slate-600'}>
                  {price ?? 'ფასი მოთხოვნით'}
                </p>
              </div>
              {price && <p className="text-xs text-slate-500">დღგ-ს ჩათვლით</p>}
            </div>
            <OrderActions name={visible.name} model={visible.model} url={url} />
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
              [ShieldCheck, 'ოფიციალური გარანტია'],
              [Truck, 'მიწოდება საქართველოში'],
              [BadgeCheck, 'ორიგინალი პროდუქცია'],
              [Headset, 'უფასო კონსულტაცია'],
            ].map(([Icon, t]) => {
              const I = Icon as typeof ShieldCheck;
              return (
                <li key={t as string} className="flex items-center gap-2">
                  <I className="h-4 w-4 shrink-0 text-aqua-600" aria-hidden />
                  {t as string}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="container-x mt-12 grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <section aria-labelledby="desc">
          <h2 id="desc" className="mb-4 text-xl font-bold text-navy-900">აღწერა</h2>
          <div className="whitespace-pre-line rounded-2xl bg-white p-6 leading-relaxed text-slate-700 shadow-card ring-1 ring-slate-900/5">
            {visible.description}
          </div>
        </section>
        <section aria-labelledby="specs" className="space-y-4">
          <h2 id="specs" className="text-xl font-bold text-navy-900">ტექნიკური მახასიათებლები</h2>
          <SpecTable title="ნომინალური პარამეტრები" specs={rated} />
          <SpecTable title="ტექნიკური მახასიათებლები" specs={technical} />
        </section>
      </div>

      {(relLoading || (related && related.length > 0)) && (
        <section aria-labelledby="related" className="container-x mt-16">
          <SectionHeading
            id="related"
            eyebrow="მსგავსი"
            title="მსგავსი პროდუქცია"
            action={
              category && (
                <Link to={ROUTES.category(category.slug)} className="btn-ghost">
                  {category.name} <ArrowRight className="h-4 w-4" aria-hidden />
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
