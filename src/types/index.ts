export type Availability = 'in_stock' | 'on_order' | 'out_of_stock';
export type SpecGroup = 'rated' | 'technical';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  order: number;
}

export interface CategoryWithCount extends Category {
  productCount: number;
}

export interface ProductImage {
  id: string;
  /** Full-size image (max ~1600px). */
  url: string;
  /** Small thumbnail (~480px) used in cards & lists. */
  thumb: string;
  width: number;
  height: number;
  alt?: string;
}

export interface ProductSpec {
  id: string;
  name: string;
  value: string;
  unit?: string;
  group: SpecGroup;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  model: string;
  brand: string;
  categoryId: string;
  description: string;
  images: ProductImage[];
  specs: ProductSpec[];
  availability: Availability;
  price: number | null;
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Lightweight shape returned by list endpoints (mirrors a narrow SQL select). */
export interface ProductSummary {
  id: string;
  slug: string;
  name: string;
  model: string;
  brand: string;
  categoryId: string;
  image: ProductImage | null;
  availability: Availability;
  price: number | null;
  featured: boolean;
  published: boolean;
  createdAt: string;
}

export type ProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

export type ProductSort = 'newest' | 'oldest' | 'name_asc' | 'price_asc' | 'price_desc';

export interface ProductQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
  sort?: ProductSort;
  featured?: boolean;
  availability?: Availability;
  /** Public site always uses 'published'. Admin may use 'all' / 'hidden'. */
  visibility?: 'published' | 'hidden' | 'all';
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface Advantage {
  icon: string;
  title: string;
  text: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface SiteSettings {
  companyName: string;
  companyTagline: string;
  logoUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  workingHours: string;
  mapUrl: string;
  facebookUrl: string;
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaText: string;
    bannerUrl: string;
  };
  about: {
    title: string;
    text: string;
    stats: StatItem[];
  };
  advantages: Advantage[];
}

export interface DashboardStats {
  totalProducts: number;
  published: number;
  hidden: number;
  featured: number;
  outOfStock: number;
  categories: number;
  byCategory: { categoryId: string; name: string; count: number }[];
  recent: ProductSummary[];
}
