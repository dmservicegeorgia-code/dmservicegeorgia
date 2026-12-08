import { memo, type ImgHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Home, PackageSearch } from 'lucide-react';
import type { Availability } from '@/types';
import { cn } from '@/utils';
import { useI18n } from '@/i18n';

/* ---------- Image ---------- */
type ImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'width' | 'height'> & {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
};

// React 18 passes unknown lowercase attributes through to the DOM.
const PRIORITY_ATTR = { fetchpriority: 'high' } as Record<string, string>;

/**
 * Always renders explicit dimensions (no CLS), lazy-loads off-screen images
 * and decodes async. `priority` is for the LCP image only.
 */
export const Img = memo(function Img({ priority, className, ...rest }: ImgProps) {
  return (
    <img
      {...rest}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      {...(priority ? PRIORITY_ATTR : null)}
      className={className}
    />
  );
});

/* ---------- Skeleton ---------- */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} aria-hidden="true" />;
}

/* ---------- Spinner ---------- */
export function Spinner({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <span
      role="status"
      aria-label={t('loading')}
      className={cn('inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-r-transparent', className)}
    />
  );
}

/* ---------- Availability badge ---------- */
const availabilityStyle: Record<Availability, string> = {
  in_stock: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  on_order: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  out_of_stock: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};
const dotStyle: Record<Availability, string> = {
  in_stock: 'bg-emerald-500',
  on_order: 'bg-amber-500',
  out_of_stock: 'bg-slate-400',
};
export function AvailabilityBadge({ value, className }: { value: Availability; className?: string }) {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        availabilityStyle[value],
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', dotStyle[value])} />
      {t(value)}
    </span>
  );
}

/* ---------- Empty state ---------- */
export function EmptyState({
  title,
  text,
  action,
  icon,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-navy-50 text-navy-600">
        {icon ?? <PackageSearch className="h-7 w-7" aria-hidden />}
      </div>
      <h3 className="text-lg font-semibold text-navy-900">{title}</h3>
      {text && <p className="mt-1 max-w-md text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ---------- Breadcrumbs ---------- */
export interface Crumb {
  label: string;
  to?: string;
}
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const { t, to } = useI18n();
  return (
    <nav aria-label={t('breadcrumb')} className={cn('text-sm', className)}>
      <ol className="flex flex-wrap items-center gap-1.5 text-slate-700">
        <li>
          <Link to={to('/')} className="inline-flex items-center gap-1 hover:text-navy-700">
            <Home className="h-3.5 w-3.5" aria-hidden />
            <span>{t('products')}</span>
          </Link>
        </li>
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" aria-hidden />
            {c.to && i < items.length - 1 ? (
              <Link to={c.to} className="hover:text-navy-700">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="line-clamp-1 font-medium text-slate-700">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- Pagination ---------- */
function pageList(page: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | '…')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) out.push('…');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < total - 1) out.push('…');
  out.push(total);
  return out;
}

export function Pagination({
  page,
  totalPages,
  onChange,
  className,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  const { t } = useI18n();
  if (totalPages <= 1) return null;
  const btn =
    'grid h-10 min-w-10 place-items-center rounded-xl px-3 text-sm font-semibold transition-colors disabled:opacity-40';
  return (
    <nav aria-label={t('pages')} className={cn('flex items-center justify-center gap-1.5', className)}>
      <button
        type="button"
        className={cn(btn, 'bg-white ring-1 ring-slate-200 hover:bg-slate-50')}
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label={t('prevPage')}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pageList(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              btn,
              p === page ? 'bg-navy-800 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50',
            )}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        className={cn(btn, 'bg-white ring-1 ring-slate-200 hover:bg-slate-50')}
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label={t('nextPage')}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

/* ---------- Section heading ---------- */
export function SectionHeading({
  eyebrow,
  title,
  text,
  action,
  id,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-navy-600">
            <span className="h-px w-6 bg-aqua-500" />
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          {title}
        </h2>
        {text && <p className="mt-2 text-slate-600">{text}</p>}
      </div>
      {action}
    </div>
  );
}
