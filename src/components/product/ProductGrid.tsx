import { useMemo } from 'react';
import { useCategories } from '@/hooks';
import type { ProductSummary } from '@/types';
import { cn } from '@/utils';
import { categoryText, useI18n } from '@/i18n';
import { ProductCard, ProductCardSkeleton } from './ProductCard';

interface Props {
  items: ProductSummary[] | undefined;
  loading?: boolean;
  skeletonCount?: number;
  className?: string;
  /** Mark the first N images as high priority (above-the-fold LCP). */
  priorityCount?: number;
}

export function ProductGrid({ items, loading, skeletonCount = 8, className, priorityCount = 0 }: Props) {
  const { data: categories } = useCategories();
  const { lang } = useI18n();
  const cats = useMemo(() => new Map(categories?.map((c) => [c.id, { name: categoryText(c, lang).name, slug: c.slug }])), [categories, lang]);
  const grid = cn('grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4', className);

  if (!items && loading) {
    return (
      <div className={grid} aria-busy="true">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  return (
    <div className={cn(grid, loading && 'opacity-60 transition-opacity')} aria-busy={loading}>
      {items?.map((p, i) => (
        <ProductCard key={p.id} product={p} categoryName={cats.get(p.categoryId)?.name} categorySlug={cats.get(p.categoryId)?.slug} priority={i < priorityCount} />
      ))}
    </div>
  );
}
