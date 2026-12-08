import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ImageOff } from 'lucide-react';
import { ROUTES } from '@/config';
import type { ProductSummary } from '@/types';
import { formatPrice } from '@/utils';
import { AvailabilityBadge, Img, Skeleton } from '@/components/ui';
import { productName, useI18n } from '@/i18n';

interface Props {
  product: ProductSummary;
  categoryName?: string;
  categorySlug?: string;
  priority?: boolean;
}

export const ProductCard = memo(function ProductCard({ product: p, categoryName, categorySlug, priority }: Props) {
  const { t, to, lang } = useI18n();
  const price = formatPrice(p.price);
  const name = productName(p, lang, categorySlug);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-900/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        {p.image ? (
          <Img
            src={p.image.thumb}
            alt={(lang === 'ka' && p.image.alt) || `${name} ${p.model}`}
            width={400}
            height={400}
            sizes="(min-width:1280px) 280px, (min-width:640px) 33vw, 50vw"
            priority={priority}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid h-full place-items-center text-slate-300">
            <ImageOff className="h-10 w-10" aria-hidden />
          </div>
        )}
        <div className="absolute left-3 top-3">
          <AvailabilityBadge value={p.availability} className="bg-white/90 backdrop-blur" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="mb-1 flex min-w-0 items-center gap-2 text-xs font-medium text-slate-500">
          <span translate="no" className="notranslate truncate whitespace-nowrap font-semibold uppercase tracking-wide text-navy-600">{p.brand}</span>
          {categoryName && (
            <>
              <span className="hidden text-slate-300 sm:inline">•</span>
              <span className="hidden truncate sm:inline">{categoryName}</span>
            </>
          )}
        </p>
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-navy-900">
          <Link to={to(ROUTES.product(p.slug))} className="after:absolute after:inset-0 focus:outline-none">
            {name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          {t('model')}: <span className="font-medium text-slate-700">{p.model}</span>
        </p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <p className={price ? 'text-lg font-bold text-navy-900' : 'text-sm font-medium text-slate-500'}>
            {price ?? t('priceOnRequest')}
          </p>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-navy-50 text-navy-700 transition group-hover:bg-aqua-400 group-hover:text-navy-950">
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
});

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-900/5">
      <Skeleton className="aspect-square rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-4 h-6 w-1/3" />
      </div>
    </div>
  );
}
