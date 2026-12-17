export type StockStatus = 'in_stock' | 'sold_out';
export type ProductCondition = 'Brand New Sealed' | 'Grade A+ Tested' | 'Open-Box';
export type CatalogSort = 'featured' | 'price_asc' | 'price_desc' | 'newest';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  product_count?: number;
}

export interface Branch {
  id: number;
  name: string;
  slug: string;
  city: string;
  badge_label: string;
  address: string;
  hours: string;
  phone: string;
  maps_url: string;
  messenger_url: string;
  latitude: number | null;
  longitude: number | null;
  is_main: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface Product {
  id: number;
  category_id: number;
  title: string;
  slug: string;
  brand: string;
  badge: string;
  condition: ProductCondition;
  price: number;
  srp_price: number | null;
  monthly_installment_text: string;
  stock_status: StockStatus;
  is_featured: boolean;
  is_active: boolean;
  description: string;
  specs: ProductSpec[];
  inclusions: string[];
  payment_options: string[];
  front_image_url: string;
  back_image_url: string;
  created_at: string;
  updated_at?: string;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
}

export type ThemePreference = 'light' | 'dark';

export interface StoreSettings {
  id: number;
  store_name: string;
  tagline: string;
  primary_hotline: string;
  messenger_url: string;
  facebook_url: string;
  viber_number: string;
  warranty_summary: string;
  default_theme?: ThemePreference;
}

export interface CustomerReview {
  id: number;
  image_url: string;
  tag: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface CatalogQueryParams {
  page: number;
  pageSize: number;
  search?: string;
  categorySlug?: string;
  brands?: string[];
  budgetRange?: string;
  condition?: string;
  payment?: string;
  inStockOnly?: boolean;
  sort?: CatalogSort;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  source: 'supabase' | 'demo';
}
