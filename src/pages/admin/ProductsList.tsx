import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Copy, ExternalLink, Eye, EyeOff, Loader2, Pencil, PlusCircle, Search, Star, Trash2, X } from 'lucide-react';
import { ADMIN_PAGE_SIZE, AVAILABILITY_LABELS, ROUTES } from '@/config';
import { useCategories, useDebounce, useQuery } from '@/hooks';
import type { Availability, Paginated, ProductSummary } from '@/types';
import { cn, errorMessage, formatDate, formatPrice } from '@/utils';
import { EmptyState, Pagination, Skeleton } from '@/components/ui';
import { PageHeader } from '@/components/admin/fields';
import { useConfirm, useToast } from '@/components/admin/feedback';
import { mutate } from '@/components/admin/mutate';

type Vis = 'all' | 'published' | 'hidden';

export default function ProductsList() {
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState(params.get('q') ?? '');
  const q = useDebounce(term.trim(), 300);
  const categoryId = params.get('cat') ?? '';
  const vis = (params.get('vis') as Vis) || 'all';
  const stock = (params.get('stock') as Availability) || '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [busy, setBusy] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { data: categories } = useCategories();
  const catName = new Map(categories?.map((c) => [c.id, c.name]));

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v);
    else n.delete(k);
    if (k !== 'page') n.delete('page');
    setParams(n, { replace: true });
  };

  const effectivePage = q !== (params.get('q') ?? '') ? 1 : page;
  const key = `admin:products:${JSON.stringify({ q, categoryId, vis, stock, page: effectivePage })}`;
  const { data, loading, error } = useQuery<Paginated<ProductSummary>>(key, (api) =>
    api.products.list({
      search: q || undefined,
      categoryId: categoryId || undefined,
      visibility: vis,
      availability: stock || undefined,
      page: effectivePage,
      pageSize: ADMIN_PAGE_SIZE,
    }),
  );

  const pageIds = data?.items.map((p) => p.id) ?? [];
  const selectedOnPage = pageIds.filter((id) => selected.has(id)).length;
  const allOnPage = pageIds.length > 0 && selectedOnPage === pageIds.length;
  const headerBox = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (headerBox.current) headerBox.current.indeterminate = selectedOnPage > 0 && !allOnPage;
  }, [selectedOnPage, allOnPage]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const togglePage = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      for (const id of pageIds) {
        if (allOnPage) next.delete(id);
        else next.add(id);
      }
      return next;
    });

  const removeSelected = async () => {
    const ids = [...selected];
    const yes = await confirm({
      title: 'მონიშნული პროდუქტების წაშლა',
      text: `ნამდვილად გსურთ ${ids.length} პროდუქტის წაშლა? მათი ფოტოებიც წაიშლება. ეს მოქმედება შეუქცევადია.`,
      confirmText: `წაშლა (${ids.length})`,
      danger: true,
    });
    if (!yes) return;
    setBulkBusy(true);
    try {
      const n = await mutate((api) => api.products.removeMany(ids), ['products']);
      setSelected(new Set());
      toast.success(`წაიშალა ${n} პროდუქტი`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBulkBusy(false);
    }
  };

  const run = async (id: string, fn: () => Promise<unknown>, ok: string) => {
    setBusy(id);
    try {
      await fn();
      toast.success(ok);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const patch = (p: ProductSummary, change: Partial<Pick<ProductSummary, 'published' | 'featured' | 'availability'>>, ok: string) =>
    run(p.id, () => mutate((api) => api.products.update(p.id, change), ['products']), ok);

  const remove = async (p: ProductSummary) => {
    const yes = await confirm({
      title: 'პროდუქტის წაშლა',
      text: `ნამდვილად გსურთ „${p.name} (${p.model})“-ის წაშლა? ეს მოქმედება შეუქცევადია.`,
      confirmText: 'წაშლა',
      danger: true,
    });
    if (yes) {
      await run(p.id, () => mutate((api) => api.products.remove(p.id), ['products']), 'პროდუქტი წაიშალა');
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(p.id);
        return next;
      });
    }
  };

  const duplicate = (p: ProductSummary) =>
    run(
      p.id,
      async () => {
        const copy = await mutate((api) => api.products.duplicate(p.id), ['products']);
        navigate(`/admin/products/${copy.id}`);
      },
      'ასლი შეიქმნა (დამალული სახით) — შეასწორეთ და გამოაქვეყნეთ',
    );

  return (
    <div>
      <PageHeader
        title="პროდუქტები"
        description={data ? `სულ ${data.total} ჩანაწერი` : ' '}
        actions={
          <Link to="/admin/products/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" aria-hidden /> დამატება
          </Link>
        }
      />

      <div className="card mb-4 grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-[1fr_200px_160px_160px]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            type="search"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              set('q', e.target.value.trim());
            }}
            placeholder="ძებნა: სახელი, მოდელი, ბრენდი"
            aria-label="ძებნა"
            className="input pl-10"
          />
        </div>
        <select value={categoryId} onChange={(e) => set('cat', e.target.value)} className="input" aria-label="კატეგორია">
          <option value="">ყველა კატეგორია</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={vis} onChange={(e) => set('vis', e.target.value === 'all' ? '' : e.target.value)} className="input" aria-label="ხილვადობა">
          <option value="all">ყველა</option>
          <option value="published">გამოქვეყნებული</option>
          <option value="hidden">დამალული</option>
        </select>
        <select value={stock} onChange={(e) => set('stock', e.target.value)} className="input" aria-label="მარაგი">
          <option value="">ნებისმიერი მარაგი</option>
          {(Object.keys(AVAILABILITY_LABELS) as Availability[]).map((a) => (
            <option key={a} value={a}>{AVAILABILITY_LABELS[a]}</option>
          ))}
        </select>
      </div>

      {selected.size > 0 && (
        <div className="sticky top-14 z-20 mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-navy-900 px-4 py-3 text-sm text-white shadow-lift lg:top-2">
          <span className="font-semibold">მონიშნულია: {selected.size}</span>
          <button type="button" onClick={() => setSelected(new Set())} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-navy-200 hover:bg-white/10 hover:text-white">
            <X className="h-4 w-4" aria-hidden /> მონიშვნის გაუქმება
          </button>
          <button type="button" onClick={removeSelected} disabled={bulkBusy} className="btn-danger ml-auto py-2">
            {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Trash2 className="h-4 w-4" aria-hidden />}
            წაშლა ({selected.size})
          </button>
        </div>
      )}

      {error && <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {data && data.items.length === 0 ? (
        <EmptyState
          title="პროდუქტი ვერ მოიძებნა"
          text="შეცვალეთ ფილტრი ან დაამატეთ ახალი პროდუქტი."
          action={<Link to="/admin/products/new" className="btn-primary">პროდუქტის დამატება</Link>}
        />
      ) : (
        <div className={cn('card overflow-hidden', loading && data && 'opacity-60')}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-10 py-3 pl-4">
                    <input
                      ref={headerBox}
                      type="checkbox"
                      checked={allOnPage}
                      onChange={togglePage}
                      disabled={!pageIds.length}
                      aria-label="გვერდზე ყველას მონიშვნა"
                      className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-navy-800"
                    />
                  </th>
                  <th className="px-4 py-3">პროდუქტი</th>
                  <th className="px-4 py-3">კატეგორია</th>
                  <th className="px-4 py-3">ფასი</th>
                  <th className="px-4 py-3">მარაგი</th>
                  <th className="px-4 py-3 text-center">რჩეული</th>
                  <th className="px-4 py-3 text-center">საიტზე</th>
                  <th className="px-4 py-3 text-right">მოქმედება</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!data && loading
                  ? Array.from({ length: 8 }, (_, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3" colSpan={8}>
                          <Skeleton className="h-11 w-full" />
                        </td>
                      </tr>
                    ))
                  : data?.items.map((p) => (
                      <tr
                        key={p.id}
                        className={cn(
                          'transition hover:bg-slate-50/70',
                          selected.has(p.id) && 'bg-aqua-50/60 hover:bg-aqua-50',
                          (busy === p.id || (bulkBusy && selected.has(p.id))) && 'pointer-events-none opacity-50',
                        )}
                      >
                        <td className="w-10 py-3 pl-4">
                          <input
                            type="checkbox"
                            checked={selected.has(p.id)}
                            onChange={() => toggle(p.id)}
                            aria-label={`მონიშვნა: ${p.name}`}
                            className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-navy-800"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Link to={`/admin/products/${p.id}`} className="flex items-center gap-3">
                            {p.image ? (
                              <img src={p.image.thumb} alt="" width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 rounded-lg bg-slate-100 object-cover" />
                            ) : (
                              <span className="h-12 w-12 shrink-0 rounded-lg bg-slate-100" />
                            )}
                            <span className="min-w-0">
                              <span className="block max-w-[280px] truncate font-semibold text-navy-900 hover:text-aqua-700">{p.name}</span>
                              <span className="block text-xs text-slate-500">
                                {p.brand} · {p.model} · {formatDate(p.createdAt)}
                              </span>
                            </span>
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{catName.get(p.categoryId) ?? '—'}</td>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy-900">{formatPrice(p.price) ?? <span className="font-normal text-slate-400">მოთხოვნით</span>}</td>
                        <td className="px-4 py-3">
                          <select
                            value={p.availability}
                            onChange={(e) => patch(p, { availability: e.target.value as Availability }, 'მარაგის სტატუსი განახლდა')}
                            aria-label="მარაგის სტატუსი"
                            className={cn(
                              'rounded-lg border-0 py-1.5 pl-2.5 pr-7 text-xs font-semibold ring-1 ring-inset focus:ring-2 focus:ring-aqua-500',
                              p.availability === 'in_stock' && 'bg-emerald-50 text-emerald-700 ring-emerald-200',
                              p.availability === 'on_order' && 'bg-amber-50 text-amber-700 ring-amber-200',
                              p.availability === 'out_of_stock' && 'bg-slate-100 text-slate-600 ring-slate-200',
                            )}
                          >
                            {(Object.keys(AVAILABILITY_LABELS) as Availability[]).map((a) => (
                              <option key={a} value={a}>{AVAILABILITY_LABELS[a]}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => patch(p, { featured: !p.featured }, p.featured ? 'მოიხსნა რჩეულებიდან' : 'დაემატა რჩეულებში')}
                            aria-label={p.featured ? 'რჩეულებიდან მოხსნა' : 'რჩეულად მონიშვნა'}
                            aria-pressed={p.featured}
                            className="rounded-lg p-1.5 hover:bg-amber-50"
                          >
                            <Star className={cn('h-5 w-5', p.featured ? 'fill-amber-400 text-amber-500' : 'text-slate-300')} />
                          </button>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => patch(p, { published: !p.published }, p.published ? 'პროდუქტი დაიმალა' : 'პროდუქტი გამოქვეყნდა')}
                            aria-label={p.published ? 'დამალვა' : 'გამოქვეყნება'}
                            aria-pressed={p.published}
                            className={cn(
                              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
                              p.published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500',
                            )}
                          >
                            {p.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                            {p.published ? 'ჩანს' : 'დამალული'}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-0.5">
                            {p.published && (
                              <a href={ROUTES.product(p.slug)} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-800" aria-label="საიტზე ნახვა" title="საიტზე ნახვა">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                            <Link to={`/admin/products/${p.id}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-800" aria-label="რედაქტირება" title="რედაქტირება">
                              <Pencil className="h-4 w-4" />
                            </Link>
                            <button type="button" onClick={() => duplicate(p)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-800" aria-label="დუბლირება" title="დუბლირება">
                              <Copy className="h-4 w-4" />
                            </button>
                            <button type="button" onClick={() => remove(p)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="წაშლა" title="წაშლა">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {data && <Pagination className="mt-6" page={data.page} totalPages={data.totalPages} onChange={(p) => set('page', String(p))} />}
    </div>
  );
}
