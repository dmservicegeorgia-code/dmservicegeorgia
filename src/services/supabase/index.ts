/**
 * Supabase implementation of the DataService contract (see supabase/migrations/).
 *
 *  - Public reads (catalog, product page, categories, settings) go through
 *    `restGet` with the anon key: narrow column lists, server-side filtering,
 *    sorting and range pagination. RLS only returns published products.
 *  - Admin reads/writes, stats and image uploads use the lazily loaded
 *    supabase-js client with the signed-in admin's session.
 *  - Images are uploaded already compressed (WebP) with a 1-year cache header
 *    and unique names, so browsers/CDN never re-download them.
 *  - No realtime subscriptions; the client cache + invalidate() after admin
 *    writes keeps request count and egress low.
 */
import { STORAGE_BUCKET, SUPABASE_URL } from '@/config';
import type {
  Category,
  CategoryWithCount,
  DashboardStats,
  Paginated,
  Product,
  ProductImage,
  ProductInput,
  ProductQuery,
  ProductSort,
  ProductSummary,
  SiteSettings,
} from '@/types';
import { slugify } from '@/utils';
import type { DataService } from '../types';
import { getClient } from './client';
import { ilikeTerm, restGet } from './rest';

/* ---------- column lists: DB snake_case → app camelCase via PostgREST aliases ---------- */
const SUMMARY_COLS =
  'id,slug,name,model,brand,categoryId:category_id,image:images->0,availability,price,featured,published,createdAt:created_at';
const FULL_COLS =
  'id,slug,name,model,brand,categoryId:category_id,description,images,specs,availability,price,featured,published,createdAt:created_at,updatedAt:updated_at';
const CATEGORY_COLS = 'id,slug,name,description,image,order:sort_order';

const ORDER: Record<ProductSort, string> = {
  newest: 'created_at.desc',
  oldest: 'created_at.asc',
  name_asc: 'name.asc',
  price_asc: 'price.asc.nullslast',
  price_desc: 'price.desc.nullslast',
};

type CategoryRow = Category & { products?: { count: number }[] };
const withCount = (c: CategoryRow): CategoryWithCount => {
  const { products, ...rest } = c;
  return { ...rest, productCount: products?.[0]?.count ?? 0 };
};

function toRow(p: Partial<ProductInput>) {
  const row: Record<string, unknown> = {};
  const map: Record<string, string> = { categoryId: 'category_id' };
  for (const [k, v] of Object.entries(p)) if (v !== undefined) row[map[k] ?? k] = v;
  return row;
}

function fail(error: { message: string; code?: string } | null, fallback = 'ოპერაცია ვერ შესრულდა'): void {
  if (!error) return;
  if (error.code === '23505') throw new Error('ასეთი მისამართი (slug) უკვე არსებობს');
  if (error.code === '23503') throw new Error('ჩანაწერი გამოიყენება სხვაგან და ვერ წაიშლება');
  if (error.code === '23514') throw new Error('მონაცემი დასაშვებ ზომას აღემატება (ტექსტი, ფოტოების ან მახასიათებლების რაოდენობა)');
  if (/exceeded the maximum allowed size|payload too large/i.test(error.message)) throw new Error('ფაილი 200 KB-ზე დიდია');
  if (error.code === '42501' || /row-level security/i.test(error.message)) throw new Error('უფლება არ გაქვთ — შედით ადმინის ანგარიშით');
  throw new Error(error.message || fallback);
}

async function uniqueSlug(base: string, exceptId?: string): Promise<string> {
  const sb = await getClient();
  const root = slugify(base) || 'product';
  const { data, error } = await sb.from('products').select('id,slug').like('slug', `${root}%`);
  fail(error);
  const taken = new Set((data ?? []).filter((r) => r.id !== exceptId).map((r) => r.slug as string));
  let slug = root;
  let n = 2;
  while (taken.has(slug)) slug = `${root}-${n++}`;
  return slug;
}

const ext = (blob: Blob) => (blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg');
const rand = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16);

/* ------------------------------ storage hygiene ------------------------------ */
// Free plan = 1 GB of storage. Files are deleted as soon as nothing points at
// them any more, so replaced/removed photos never pile up.

const STORAGE_QUOTA = 1024 * 1024 * 1024;
const PUBLIC_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/`;
/** Bucket path for one of our own files, or null for external/static URLs (e.g. /img/...). */
const pathOf = (url: string | undefined | null) => (url && url.startsWith(PUBLIC_PREFIX) ? decodeURIComponent(url.slice(PUBLIC_PREFIX.length)) : null);

async function removePaths(paths: (string | null)[]): Promise<void> {
  const list = [...new Set(paths.filter((p): p is string => !!p))];
  if (!list.length) return;
  const sb = await getClient();
  // Best effort: a failed cleanup must never fail the user's save; the
  // "cleanup" tool in settings catches anything left behind.
  await sb.storage.from(STORAGE_BUCKET).remove(list).catch(() => undefined);
}

/** Deletes product image files that no remaining product references (duplicates share files). */
async function releaseProductImages(images: ProductImage[]): Promise<void> {
  if (!images.length) return;
  const sb = await getClient();
  const orphaned = await Promise.all(
    images.map(async (img) => {
      if (!pathOf(img.url)) return null;
      const { count, error } = await sb
        .from('products')
        .select('id', { count: 'exact', head: true })
        // jsonb containment needs a JSON string (an array would be sent as a Postgres array literal).
        .contains('images', JSON.stringify([{ url: img.url }]));
      return !error && count === 0 ? img : null;
    }),
  );
  await removePaths(orphaned.flatMap((img) => (img ? [pathOf(img.url), pathOf(img.thumb)] : [])));
}

interface StoredFile {
  path: string;
  size: number;
  createdAt: number;
}

async function listAll(prefix = ''): Promise<StoredFile[]> {
  const sb = await getClient();
  const out: StoredFile[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await sb.storage.from(STORAGE_BUCKET).list(prefix, { limit: 1000, offset });
    fail(error);
    const rows = data ?? [];
    for (const f of rows) {
      const path = prefix ? `${prefix}/${f.name}` : f.name;
      if (f.id === null) out.push(...(await listAll(path))); // folder
      else out.push({ path, size: Number(f.metadata?.size ?? 0), createdAt: Date.parse(f.created_at ?? '') || 0 });
    }
    if (rows.length < 1000) return out;
  }
}

/** Every product's images. Paged: the API returns at most 1000 rows per request. */
async function allProductImages(): Promise<ProductImage[][]> {
  const sb = await getClient();
  const out: ProductImage[][] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from('products').select('images').order('id').range(from, from + 999);
    fail(error);
    const rows = (data ?? []) as { images: ProductImage[] }[];
    out.push(...rows.map((r) => r.images ?? []));
    if (rows.length < 1000) return out;
  }
}

async function upload(path: string, blob: Blob): Promise<string> {
  const sb = await getClient();
  const { error } = await sb.storage.from(STORAGE_BUCKET).upload(path, blob, {
    contentType: blob.type || 'image/jpeg',
    cacheControl: '31536000',
    upsert: false,
  });
  fail(error, 'სურათი ვერ აიტვირთა');
  return sb.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function createSupabaseService(): DataService {
  return {
    products: {
      async list(q: ProductQuery): Promise<Paginated<ProductSummary>> {
        const page = Math.max(1, q.page ?? 1);
        const pageSize = Math.min(100, Math.max(1, q.pageSize ?? 12));
        const from = (page - 1) * pageSize;
        const vis = q.visibility ?? 'published';
        const order = ORDER[q.sort ?? 'newest'];

        let items: ProductSummary[];
        let total: number;
        if (vis === 'published') {
          const f = [
            `select=${SUMMARY_COLS}`,
            'published=is.true',
            q.categoryId && `category_id=eq.${encodeURIComponent(q.categoryId)}`,
            q.featured !== undefined && `featured=is.${q.featured}`,
            q.availability && `availability=eq.${q.availability}`,
            q.search?.trim() && `search_text=ilike.${ilikeTerm(q.search)}`,
            `order=${order},id.asc`,
            `offset=${from}`,
            `limit=${pageSize}`,
          ].filter(Boolean);
          const r = await restGet<ProductSummary[]>(`products?${f.join('&')}`, { count: true });
          items = r.data;
          total = r.total ?? items.length;
        } else {
          const sb = await getClient();
          let qb = sb.from('products').select(SUMMARY_COLS, { count: 'exact' });
          if (vis === 'hidden') qb = qb.eq('published', false);
          if (q.categoryId) qb = qb.eq('category_id', q.categoryId);
          if (q.featured !== undefined) qb = qb.eq('featured', q.featured);
          if (q.availability) qb = qb.eq('availability', q.availability);
          if (q.search?.trim()) qb = qb.ilike('search_text', `%${q.search.trim().toLocaleLowerCase('ka')}%`);
          const [col, dir, nulls] = order.split('.');
          const { data, count, error } = await qb
            .order(col, { ascending: dir === 'asc', nullsFirst: nulls ? false : undefined })
            .order('id')
            .range(from, from + pageSize - 1);
          fail(error);
          items = (data ?? []) as unknown as ProductSummary[];
          total = count ?? items.length;
        }
        return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
      },

      async getBySlug(slug) {
        const r = await restGet<Product[]>(`products?select=${FULL_COLS}&slug=eq.${encodeURIComponent(slug)}&published=is.true&limit=1`);
        return r.data[0] ?? null;
      },

      async getById(id) {
        const sb = await getClient();
        const { data, error } = await sb.from('products').select(FULL_COLS).eq('id', id).maybeSingle();
        fail(error);
        return (data as unknown as Product) ?? null;
      },

      async related(product, limit) {
        const r = await restGet<ProductSummary[]>(
          `products?select=${SUMMARY_COLS}&published=is.true&category_id=eq.${encodeURIComponent(product.categoryId)}&id=neq.${encodeURIComponent(product.id)}&order=created_at.desc&limit=${limit}`,
        );
        return r.data;
      },

      async create(input) {
        const sb = await getClient();
        const slug = await uniqueSlug(input.slug || `${input.brand} ${input.model}`);
        const { data, error } = await sb.from('products').insert(toRow({ ...input, slug })).select(FULL_COLS).single();
        fail(error);
        return data as unknown as Product;
      },

      async update(id, patch) {
        const sb = await getClient();
        const before = patch.images ? await this.getById(id) : null;
        const next = { ...patch };
        if (patch.slug !== undefined) next.slug = await uniqueSlug(patch.slug || `${patch.brand ?? ''} ${patch.model ?? ''}`, id);
        const { data, error } = await sb.from('products').update(toRow(next)).eq('id', id).select(FULL_COLS).single();
        fail(error);
        const saved = data as unknown as Product;
        if (before) await releaseProductImages(before.images.filter((o) => !saved.images.some((n) => n.url === o.url)));
        return saved;
      },

      async remove(id) {
        const sb = await getClient();
        const before = await this.getById(id);
        const { error } = await sb.from('products').delete().eq('id', id);
        fail(error);
        // Files shared with a duplicate stay until the last product using them is gone.
        if (before) await releaseProductImages(before.images);
      },

      async removeMany(ids) {
        if (!ids.length) return 0;
        const sb = await getClient();
        const { data: rows, error: readErr } = await sb.from('products').select('images').in('id', ids);
        fail(readErr);
        const { count, error } = await sb.from('products').delete({ count: 'exact' }).in('id', ids);
        fail(error);
        // One storage cleanup for all deleted products (shared images are kept).
        const unique = new Map<string, ProductImage>();
        for (const r of (rows ?? []) as { images: ProductImage[] }[]) for (const img of r.images ?? []) unique.set(img.url, img);
        await releaseProductImages([...unique.values()]);
        return count ?? ids.length;
      },

      async duplicate(id) {
        const src = await this.getById(id);
        if (!src) throw new Error('ჩანაწერი ვერ მოიძებნა');
        const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = src;
        void _id; void _c; void _u;
        return this.create({
          ...rest,
          name: `${src.name} (ასლი)`,
          slug: `${src.slug}-copy`,
          published: false,
          featured: false,
          specs: src.specs.map((s) => ({ ...s, id: `sp-${rand()}` })),
        });
      },

      async slugExists(slug, exceptId) {
        const sb = await getClient();
        let qb = sb.from('products').select('id', { count: 'exact', head: true }).eq('slug', slug);
        if (exceptId) qb = qb.neq('id', exceptId);
        const { count, error } = await qb;
        fail(error);
        return (count ?? 0) > 0;
      },
    },

    categories: {
      async list() {
        const r = await restGet<CategoryRow[]>(`categories?select=${CATEGORY_COLS},products(count)&products.published=is.true&order=sort_order.asc`);
        return r.data.map(withCount);
      },
      async create(input) {
        const sb = await getClient();
        const { count } = await sb.from('categories').select('id', { count: 'exact', head: true });
        const { data, error } = await sb
          .from('categories')
          .insert({ ...input, slug: slugify(input.slug || input.name) || `category-${rand().slice(0, 6)}`, sort_order: count ?? 0 })
          .select(CATEGORY_COLS)
          .single();
        fail(error);
        return data as unknown as Category;
      },
      async update(id, patch) {
        const sb = await getClient();
        const old = patch.image !== undefined ? (await sb.from('categories').select('image').eq('id', id).maybeSingle()).data : null;
        const row = { ...patch, ...(patch.slug !== undefined ? { slug: slugify(patch.slug || patch.name || '') } : {}) };
        const { data, error } = await sb.from('categories').update(row).eq('id', id).select(CATEGORY_COLS).single();
        fail(error);
        if (old?.image && old.image !== patch.image) await removePaths([pathOf(old.image)]);
        return data as unknown as Category;
      },
      async remove(id) {
        const sb = await getClient();
        const { count } = await sb.from('products').select('id', { count: 'exact', head: true }).eq('category_id', id);
        if (count) throw new Error('კატეგორიაში არის პროდუქტები. ჯერ გადაიტანეთ ან წაშალეთ ისინი.');
        const old = (await sb.from('categories').select('image').eq('id', id).maybeSingle()).data;
        const { error } = await sb.from('categories').delete().eq('id', id);
        fail(error);
        await removePaths([pathOf(old?.image)]);
      },
      async reorder(ids) {
        const sb = await getClient();
        const results = await Promise.all(ids.map((id, i) => sb.from('categories').update({ sort_order: i }).eq('id', id)));
        fail(results.find((r) => r.error)?.error ?? null);
      },
    },

    settings: {
      async get() {
        const r = await restGet<{ data: SiteSettings }[]>('settings?select=data&id=eq.1');
        if (!r.data[0]) throw new Error('პარამეტრები ვერ მოიძებნა');
        return r.data[0].data;
      },
      async update(s) {
        const sb = await getClient();
        const old = (await sb.from('settings').select('data').eq('id', 1).maybeSingle()).data?.data as SiteSettings | undefined;
        const { error } = await sb.from('settings').upsert({ id: 1, data: s, updated_at: new Date().toISOString() });
        fail(error);
        if (old?.logoUrl && old.logoUrl !== s.logoUrl) await removePaths([pathOf(old.logoUrl)]);
        return s;
      },
    },

    stats: {
      async dashboard(): Promise<DashboardStats> {
        const sb = await getClient();
        const head = { count: 'exact' as const, head: true };
        const [all, pub, feat, oos, cats, recent] = await Promise.all([
          sb.from('products').select('id', head),
          sb.from('products').select('id', head).eq('published', true),
          sb.from('products').select('id', head).eq('featured', true),
          sb.from('products').select('id', head).eq('availability', 'out_of_stock'),
          sb.from('categories').select('id,name,products(count)').order('sort_order'),
          sb.from('products').select(SUMMARY_COLS).order('updated_at', { ascending: false }).limit(6),
        ]);
        for (const r of [all, pub, feat, oos, cats, recent]) fail(r.error);
        const total = all.count ?? 0;
        const published = pub.count ?? 0;
        const catRows = (cats.data ?? []) as unknown as { id: string; name: string; products: { count: number }[] }[];
        return {
          totalProducts: total,
          published,
          hidden: total - published,
          featured: feat.count ?? 0,
          outOfStock: oos.count ?? 0,
          categories: catRows.length,
          byCategory: catRows.map((c) => ({ categoryId: c.id, name: c.name, count: c.products?.[0]?.count ?? 0 })),
          recent: (recent.data ?? []) as unknown as ProductSummary[],
        };
      },
    },

    storage: {
      async uploadProductImage(img, alt) {
        const base = `products/${new Date().getFullYear()}/${rand()}`;
        const [url, thumb] = await Promise.all([
          upload(`${base}.${ext(img.full)}`, img.full),
          upload(`${base}-thumb.${ext(img.thumb)}`, img.thumb),
        ]);
        return { id: `img-${rand()}`, url, thumb, width: img.width, height: img.height, alt };
      },
      uploadAsset: (blob, folder) => upload(`${folder}/${rand()}.${ext(blob)}`, blob),

      async usage() {
        const files = await listAll();
        return { files: files.length, bytes: files.reduce((n, f) => n + f.size, 0), quota: STORAGE_QUOTA };
      },

      async cleanup() {
        const sb = await getClient();
        const [files, productImages, categories, settings] = await Promise.all([
          listAll(),
          allProductImages(),
          sb.from('categories').select('image'),
          sb.from('settings').select('data').eq('id', 1).maybeSingle(),
        ]);
        fail(categories.error ?? settings.error);
        const used = new Set<string>();
        for (const images of productImages) {
          for (const img of images) [pathOf(img.url), pathOf(img.thumb)].forEach((x) => x && used.add(x));
        }
        for (const c of (categories.data ?? []) as { image: string }[]) {
          const x = pathOf(c.image);
          if (x) used.add(x);
        }
        const logo = pathOf((settings.data?.data as SiteSettings | undefined)?.logoUrl);
        if (logo) used.add(logo);
        // Skip files from the last hour: they may belong to a form that is still open.
        const cutoff = Date.now() - 60 * 60 * 1000;
        const orphans = files.filter((f) => !used.has(f.path) && f.createdAt < cutoff);
        for (let i = 0; i < orphans.length; i += 100) {
          const { error } = await sb.storage.from(STORAGE_BUCKET).remove(orphans.slice(i, i + 100).map((f) => f.path));
          fail(error);
        }
        return { removed: orphans.length, freedBytes: orphans.reduce((n, f) => n + f.size, 0) };
      },
    },
  };
}
