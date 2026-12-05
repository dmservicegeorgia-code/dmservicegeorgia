/**
 * PROTOTYPE ONLY — localStorage-backed mock of the data layer.
 * Not a production database: data lives in this browser only.
 * Mirrors the behaviour the Supabase implementation will have
 * (server-side filtering, sorting, pagination, narrow list selects).
 */
import type {
  Category,
  CategoryWithCount,
  DashboardStats,
  Paginated,
  Product,
  ProductInput,
  ProductQuery,
  ProductSummary,
  SiteSettings,
} from '@/types';
import { slugify, uid } from '@/utils';
import { processedToProductImage } from '@/utils/image';
import type { DataService } from '../types';

const STORAGE_KEY = 'dms:db:v4';
const LATENCY = 120;

interface DB {
  categories: Category[];
  products: Product[];
  settings: SiteSettings;
}

let db: DB | null = null;
let loading: Promise<DB> | null = null;

const wait = <T,>(v: T): Promise<T> =>
  new Promise((r) => setTimeout(() => r(v), LATENCY + Math.random() * 80));

const clone = <T,>(v: T): T => structuredClone(v);

async function load(): Promise<DB> {
  if (db) return db;
  loading ??= (async () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        db = JSON.parse(raw) as DB;
        return db;
      }
    } catch {
      /* corrupted storage → reseed */
    }
    const [c, p, s] = await Promise.all([
      import('@/mock/seed/categories.json'),
      import('@/mock/seed/products.json'),
      import('@/mock/seed/settings.json'),
    ]);
    db = {
      categories: c.default as Category[],
      products: p.default as Product[],
      settings: s.default as SiteSettings,
    };
    return db;
  })();
  return loading;
}

function persist(): void {
  if (!db) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      throw new Error('ბრაუზერის დროებითი მეხსიერება გადაივსო. პროტოტიპში შეამცირეთ სურათების რაოდენობა.');
    }
    throw e;
  }
}

export function resetMockDb(): void {
  localStorage.removeItem(STORAGE_KEY);
  db = null;
  loading = null;
}

const toSummary = (p: Product): ProductSummary => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  model: p.model,
  brand: p.brand,
  categoryId: p.categoryId,
  image: p.images[0] ?? null,
  availability: p.availability,
  price: p.price,
  featured: p.featured,
  published: p.published,
  createdAt: p.createdAt,
});

const norm = (s: string) => s.toLocaleLowerCase('ka').replace(/[\s\-_/]+/g, '');

function uniqueSlug(base: string, products: Product[], exceptId?: string): string {
  const root = slugify(base) || 'product';
  let slug = root;
  let n = 2;
  while (products.some((p) => p.slug === slug && p.id !== exceptId)) slug = `${root}-${n++}`;
  return slug;
}

function notFound(): never {
  throw new Error('ჩანაწერი ვერ მოიძებნა');
}

export function createMockService(): DataService {
  return {
    products: {
      async list(q: ProductQuery): Promise<Paginated<ProductSummary>> {
        const d = await load();
        const page = Math.max(1, q.page ?? 1);
        const pageSize = Math.min(100, Math.max(1, q.pageSize ?? 12));
        const vis = q.visibility ?? 'published';
        const term = q.search ? norm(q.search.trim()) : '';
        let rows = d.products.filter(
          (p) =>
            (vis === 'all' || (vis === 'published' ? p.published : !p.published)) &&
            (!q.categoryId || p.categoryId === q.categoryId) &&
            (q.featured === undefined || p.featured === q.featured) &&
            (!q.availability || p.availability === q.availability) &&
            (!term || norm(`${p.name} ${p.model} ${p.brand}`).includes(term)),
        );
        const sort = q.sort ?? 'newest';
        const byPrice = (dir: 1 | -1) => (a: Product, b: Product) => {
          if (a.price === null) return 1;
          if (b.price === null) return -1;
          return (a.price - b.price) * dir;
        };
        rows = [...rows].sort(
          sort === 'name_asc'
            ? (a, b) => a.name.localeCompare(b.name, 'ka')
            : sort === 'price_asc'
              ? byPrice(1)
              : sort === 'price_desc'
                ? byPrice(-1)
                : sort === 'oldest'
                  ? (a, b) => a.createdAt.localeCompare(b.createdAt)
                  : (a, b) => b.createdAt.localeCompare(a.createdAt),
        );
        const total = rows.length;
        const items = rows.slice((page - 1) * pageSize, page * pageSize).map(toSummary);
        return wait(clone({ items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) }));
      },

      async getBySlug(slug) {
        const d = await load();
        const p = d.products.find((x) => x.slug === slug);
        return wait(p ? clone(p) : null);
      },

      async getById(id) {
        const d = await load();
        const p = d.products.find((x) => x.id === id);
        return wait(p ? clone(p) : null);
      },

      async related(product, limit) {
        const d = await load();
        const items = d.products
          .filter((p) => p.published && p.categoryId === product.categoryId && p.id !== product.id)
          .slice(0, limit)
          .map(toSummary);
        return wait(clone(items));
      },

      async create(input: ProductInput) {
        const d = await load();
        const now = new Date().toISOString();
        const p: Product = {
          ...clone(input),
          id: uid('p'),
          slug: uniqueSlug(input.slug || `${input.brand} ${input.model}`, d.products),
          createdAt: now,
          updatedAt: now,
        };
        d.products.unshift(p);
        persist();
        return wait(clone(p));
      },

      async update(id, patch) {
        const d = await load();
        const i = d.products.findIndex((p) => p.id === id);
        if (i < 0) notFound();
        const next: Product = { ...d.products[i], ...clone(patch), updatedAt: new Date().toISOString() };
        if (patch.slug !== undefined) next.slug = uniqueSlug(patch.slug || `${next.brand} ${next.model}`, d.products, id);
        const prev = d.products[i];
        d.products[i] = next;
        try {
          persist();
        } catch (e) {
          d.products[i] = prev;
          throw e;
        }
        return wait(clone(next));
      },

      async remove(id) {
        const d = await load();
        d.products = d.products.filter((p) => p.id !== id);
        persist();
        await wait(null);
      },

      async removeMany(ids) {
        const d = await load();
        const drop = new Set(ids);
        const before = d.products.length;
        d.products = d.products.filter((p) => !drop.has(p.id));
        persist();
        return wait(before - d.products.length);
      },

      async duplicate(id) {
        const d = await load();
        const src = d.products.find((p) => p.id === id) ?? notFound();
        const now = new Date().toISOString();
        const copy: Product = {
          ...clone(src),
          id: uid('p'),
          name: `${src.name} (ასლი)`,
          slug: uniqueSlug(`${src.slug}-copy`, d.products),
          published: false,
          featured: false,
          specs: src.specs.map((s) => ({ ...s, id: uid('sp') })),
          createdAt: now,
          updatedAt: now,
        };
        d.products.unshift(copy);
        persist();
        return wait(clone(copy));
      },

      async slugExists(slug, exceptId) {
        const d = await load();
        return d.products.some((p) => p.slug === slug && p.id !== exceptId);
      },
    },

    categories: {
      async list(): Promise<CategoryWithCount[]> {
        const d = await load();
        const counts = new Map<string, number>();
        for (const p of d.products) if (p.published) counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
        const rows = [...d.categories]
          .sort((a, b) => a.order - b.order)
          .map((c) => ({ ...c, productCount: counts.get(c.id) ?? 0 }));
        return wait(clone(rows));
      },
      async create(input) {
        const d = await load();
        let slug = slugify(input.slug || input.name) || 'category';
        if (d.categories.some((c) => c.slug === slug)) slug = `${slug}-${d.categories.length + 1}`;
        const c: Category = { ...input, slug, id: uid('cat'), order: d.categories.length };
        d.categories.push(c);
        persist();
        return wait(clone(c));
      },
      async update(id, patch) {
        const d = await load();
        const c = d.categories.find((x) => x.id === id) ?? notFound();
        Object.assign(c, patch);
        if (patch.slug !== undefined) c.slug = slugify(patch.slug || c.name);
        persist();
        return wait(clone(c));
      },
      async remove(id) {
        const d = await load();
        if (d.products.some((p) => p.categoryId === id)) {
          throw new Error('კატეგორიაში არის პროდუქტები. ჯერ გადაიტანეთ ან წაშალეთ ისინი.');
        }
        d.categories = d.categories.filter((c) => c.id !== id);
        persist();
        await wait(null);
      },
      async reorder(ids) {
        const d = await load();
        ids.forEach((id, i) => {
          const c = d.categories.find((x) => x.id === id);
          if (c) c.order = i;
        });
        persist();
        await wait(null);
      },
    },

    settings: {
      async get() {
        const d = await load();
        return clone(d.settings);
      },
      async update(s) {
        const d = await load();
        const prev = d.settings;
        d.settings = clone(s);
        try {
          persist();
        } catch (e) {
          d.settings = prev;
          throw e;
        }
        return wait(clone(s));
      },
    },

    stats: {
      async dashboard(): Promise<DashboardStats> {
        const d = await load();
        const ps = d.products;
        return wait({
          totalProducts: ps.length,
          published: ps.filter((p) => p.published).length,
          hidden: ps.filter((p) => !p.published).length,
          featured: ps.filter((p) => p.featured).length,
          outOfStock: ps.filter((p) => p.availability === 'out_of_stock').length,
          categories: d.categories.length,
          byCategory: [...d.categories]
            .sort((a, b) => a.order - b.order)
            .map((c) => ({ categoryId: c.id, name: c.name, count: ps.filter((p) => p.categoryId === c.id).length })),
          recent: [...ps]
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
            .slice(0, 6)
            .map(toSummary),
        });
      },
    },

    storage: {
      // Prototype: images are inlined as compressed data URLs.
      // Supabase: upload both blobs to the `products` bucket and return public URLs.
      uploadProductImage: (img, alt) => processedToProductImage(img, alt),
      uploadAsset: (blob) =>
        new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result as string);
          r.onerror = () => reject(r.error);
          r.readAsDataURL(blob);
        }),
      usage: async () => null,
      cleanup: async () => ({ removed: 0, freedBytes: 0 }),
    },
  };
}
