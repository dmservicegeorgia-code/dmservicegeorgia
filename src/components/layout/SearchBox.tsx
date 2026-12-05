import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Search } from 'lucide-react';
import { ROUTES } from '@/config';
import { useDebounce, useQuery } from '@/hooks';
import type { Paginated, ProductSummary } from '@/types';
import { cn, formatPrice } from '@/utils';

/** Header search with debounced live suggestions (max 6 lightweight rows). */
export function SearchBox({ className, onNavigate, autoFocus }: { className?: string; onNavigate?: () => void; autoFocus?: boolean }) {
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const debounced = useDebounce(term.trim(), 280);
  const navigate = useNavigate();
  const listId = useId();
  const wrap = useRef<HTMLDivElement>(null);

  const key = debounced.length >= 2 ? `search:${debounced.toLowerCase()}` : null;
  const { data, loading } = useQuery<Paginated<ProductSummary>>(key, (api) =>
    api.products.list({ search: debounced, pageSize: 6, page: 1 }),
  );
  const items = key ? (data?.items ?? []) : [];

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  useEffect(() => setActive(-1), [debounced]);

  const finish = () => {
    setOpen(false);
    setTerm('');
    onNavigate?.();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (active >= 0 && items[active]) {
      navigate(ROUTES.product(items[active].slug));
    } else {
      const q = term.trim();
      navigate(q ? `${ROUTES.products}?q=${encodeURIComponent(q)}` : ROUTES.products);
    }
    finish();
  };

  return (
    <div ref={wrap} className={cn('relative', className)}>
      <form role="search" onSubmit={submit}>
        <label htmlFor={`${listId}-input`} className="sr-only">
          პროდუქტის ძებნა
        </label>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          id={`${listId}-input`}
          type="search"
          value={term}
          autoFocus={autoFocus}
          autoComplete="off"
          placeholder="მოძებნეთ სახელით, მოდელით ან ბრენდით…"
          onChange={(e) => {
            setTerm(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(items.length - 1, a + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(-1, a - 1));
            } else if (e.key === 'Escape') setOpen(false);
          }}
          role="combobox"
          aria-expanded={open && !!key}
          aria-controls={listId}
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          className="input h-11 rounded-full bg-slate-100/80 pl-10 pr-10 focus:bg-white"
        />
        {loading && key && (
          <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-slate-400" aria-hidden />
        )}
      </form>

      {open && key && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl bg-white shadow-lift ring-1 ring-slate-900/10">
          {items.length === 0 && !loading ? (
            <p className="px-4 py-6 text-center text-sm text-slate-500">„{debounced}“ — შედეგი ვერ მოიძებნა</p>
          ) : (
            <ul id={listId} role="listbox" className="max-h-96 overflow-auto py-1.5">
              {items.map((p, i) => (
                <li key={p.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                  <Link
                    to={ROUTES.product(p.slug)}
                    onClick={finish}
                    className={cn('flex items-center gap-3 px-3 py-2 hover:bg-slate-50', i === active && 'bg-slate-50')}
                  >
                    {p.image && (
                      <img src={p.image.thumb} alt="" width={44} height={44} className="h-11 w-11 rounded-lg bg-slate-100 object-cover" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-navy-900">{p.name}</span>
                      <span className="block truncate text-xs text-slate-500">
                        {p.brand} · {p.model}
                      </span>
                    </span>
                    {p.price !== null && <span className="text-sm font-semibold text-navy-800">{formatPrice(p.price)}</span>}
                  </Link>
                </li>
              ))}
              <li className="border-t border-slate-100 px-3 pt-1.5">
                <button type="button" onClick={submit} className="w-full rounded-lg px-1 py-2 text-left text-sm font-semibold text-aqua-700 hover:underline">
                  ყველა შედეგის ნახვა →
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
