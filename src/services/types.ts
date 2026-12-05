import type {
  Category,
  CategoryWithCount,
  DashboardStats,
  Paginated,
  Product,
  ProductImage,
  ProductInput,
  ProductQuery,
  ProductSummary,
  SiteSettings,
} from '@/types';
import type { ProcessedImage } from '@/utils/image';

/**
 * Data-access contract used by every page and hook. The prototype ships a
 * mock (localStorage) implementation; a Supabase implementation only needs to
 * satisfy this interface — no UI changes required.
 */
export interface ProductService {
  list(query: ProductQuery): Promise<Paginated<ProductSummary>>;
  getBySlug(slug: string): Promise<Product | null>;
  getById(id: string): Promise<Product | null>;
  related(product: Pick<Product, 'id' | 'categoryId'>, limit: number): Promise<ProductSummary[]>;
  create(input: ProductInput): Promise<Product>;
  update(id: string, patch: Partial<ProductInput>): Promise<Product>;
  remove(id: string): Promise<void>;
  /** Deletes several products at once; returns how many were deleted. */
  removeMany(ids: string[]): Promise<number>;
  duplicate(id: string): Promise<Product>;
  slugExists(slug: string, exceptId?: string): Promise<boolean>;
}

export type CategoryInput = Omit<Category, 'id' | 'order'>;

export interface CategoryService {
  list(): Promise<CategoryWithCount[]>;
  create(input: CategoryInput): Promise<Category>;
  update(id: string, patch: Partial<CategoryInput>): Promise<Category>;
  remove(id: string): Promise<void>;
  reorder(orderedIds: string[]): Promise<void>;
}

export interface SettingsService {
  get(): Promise<SiteSettings>;
  update(settings: SiteSettings): Promise<SiteSettings>;
}

export interface StatsService {
  dashboard(): Promise<DashboardStats>;
}

export interface StorageService {
  /** Uploads an already-compressed image (full + thumb) and returns its public URLs. */
  uploadProductImage(img: ProcessedImage, alt: string): Promise<ProductImage>;
  /** Uploads a single compressed asset (logo/banner) and returns its URL. */
  uploadAsset(blob: Blob, folder: 'branding' | 'categories'): Promise<string>;
  /** Files and bytes used in the image bucket; null when not applicable (mock). */
  usage(): Promise<StorageUsage | null>;
  /** Deletes stored files that no product, category or setting references any more. */
  cleanup(): Promise<{ removed: number; freedBytes: number }>;
}

export interface StorageUsage {
  files: number;
  bytes: number;
  /** Plan quota in bytes (Supabase Free: 1 GB). */
  quota: number;
}

export interface DataService {
  products: ProductService;
  categories: CategoryService;
  settings: SettingsService;
  stats: StatsService;
  storage: StorageService;
}
