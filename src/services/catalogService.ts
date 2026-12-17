import { supabase } from '../lib/supabase';
import {
  DEFAULT_STORE_SETTINGS,
  FALLBACK_BRANCHES,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
} from '../data/fallbackData';
import type {
  Branch,
  CatalogQueryParams,
  Category,
  CustomerReview,
  PaginatedResult,
  Product,
  StockStatus,
  StoreSettings,
} from '../types/database';

export interface StorefrontBootstrap {
  settings: StoreSettings;
  branches: Branch[];
  categories: Category[];
  featuredProducts: Product[];
  reviews: CustomerReview[];
  totalActiveProducts: number;
  source: 'supabase' | 'demo';
}

function attachCategoryCounts(categories: Category[], products: Pick<Product, 'category_id'>[]): Category[] {
  const counts = new Map<number, number>();
  for (const item of products) {
    counts.set(item.category_id, (counts.get(item.category_id) ?? 0) + 1);
  }
  return categories.map((cat) => ({
    ...cat,
    product_count: counts.get(cat.id) ?? cat.product_count ?? 0,
  }));
}

function getBudgetBounds(budgetRange?: string): { min?: number; max?: number } {
  switch (budgetRange) {
    case 'under_1000':
      return { max: 999.99 };
    case '1000_5000':
      return { min: 1000, max: 5000 };
    case '5000_15000':
      return { min: 5000, max: 15000 };
    case '15000_30000':
      return { min: 15000, max: 30000 };
    case 'above_30000':
      return { min: 30000.01 };
    default:
      return {};
  }
}

export async function fetchStorefrontBootstrap(): Promise<StorefrontBootstrap> {
  if (!supabase) {
    return {
      settings: DEFAULT_STORE_SETTINGS,
      branches: FALLBACK_BRANCHES,
      categories: attachCategoryCounts(FALLBACK_CATEGORIES, FALLBACK_PRODUCTS),
      featuredProducts: FALLBACK_PRODUCTS.filter((p) => p.is_featured).slice(0, 4),
      reviews: [],
      totalActiveProducts: FALLBACK_PRODUCTS.length,
      source: 'demo',
    };
  }

  const [settingsRes, branchesRes, categoriesRes, featuredRes, countsRes, reviewsRes] = await Promise.all([
    supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
    supabase
      .from('branches')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true }),
    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true }),
    supabase
      .from('products')
      .select('*, category:categories(id, name, slug)')
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(4),
    supabase.from('products').select('category_id', { count: 'exact' }).eq('is_active', true),
    supabase
      .from('reviews')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false }),
  ]);

  if (branchesRes.error || categoriesRes.error || featuredRes.error) {
    return {
      settings: DEFAULT_STORE_SETTINGS,
      branches: FALLBACK_BRANCHES,
      categories: attachCategoryCounts(FALLBACK_CATEGORIES, FALLBACK_PRODUCTS),
      featuredProducts: FALLBACK_PRODUCTS.filter((p) => p.is_featured).slice(0, 4),
      reviews: [],
      totalActiveProducts: FALLBACK_PRODUCTS.length,
      source: 'demo',
    };
  }

  const categories = attachCategoryCounts(
    (categoriesRes.data as Category[]) ?? [],
    (countsRes.data as Pick<Product, 'category_id'>[]) ?? []
  );

  return {
    settings: (settingsRes.data as StoreSettings) ?? DEFAULT_STORE_SETTINGS,
    branches: (branchesRes.data as Branch[]) ?? [],
    categories,
    featuredProducts: (featuredRes.data as Product[]) ?? [],
    reviews: reviewsRes.error ? [] : ((reviewsRes.data as CustomerReview[]) ?? []),
    totalActiveProducts: countsRes.count ?? 0,
    source: 'supabase',
  };
}

export async function fetchPaginatedCatalog(params: CatalogQueryParams): Promise<PaginatedResult<Product>> {
  const safePage = Math.max(1, params.page);
  const safeSize = Math.max(1, Math.min(48, params.pageSize));
  const from = (safePage - 1) * safeSize;
  const to = from + safeSize - 1;

  if (!supabase) {
    return filterFallbackCatalog(params, safePage, safeSize, from, to);
  }

  // Resolve category slug to id if specified
  let categoryIdFilter: number | null = null;
  if (params.categorySlug && params.categorySlug !== 'all') {
    const catRes = await supabase
      .from('categories')
      .select('id')
      .eq('slug', params.categorySlug)
      .eq('is_active', true)
      .maybeSingle();
    if (catRes.data?.id) {
      categoryIdFilter = catRes.data.id;
    } else {
      return {
        items: [],
        totalCount: 0,
        page: safePage,
        pageSize: safeSize,
        totalPages: 1,
        source: 'supabase',
      };
    }
  }

  let query = supabase
    .from('products')
    .select('*, category:categories(id, name, slug)', { count: 'exact' })
    .eq('is_active', true);

  if (categoryIdFilter !== null) {
    query = query.eq('category_id', categoryIdFilter);
  }

  if (params.brands && params.brands.length > 0) {
    query = query.in('brand', params.brands);
  }

  const { min, max } = getBudgetBounds(params.budgetRange);
  if (min !== undefined) query = query.gte('price', min);
  if (max !== undefined) query = query.lte('price', max);

  if (params.condition && params.condition !== 'all') {
    query = query.eq('condition', params.condition);
  }

  if (params.payment && params.payment !== 'all') {
    query = query.contains('payment_options', [params.payment]);
  }

  if (params.inStockOnly) {
    query = query.eq('stock_status', 'in_stock');
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    const sanitized = trimmedSearch.replace(/[,%()]/g, ' ').trim();
    if (sanitized) {
      query = query.or(`title.ilike.%${sanitized}%,brand.ilike.%${sanitized}%,description.ilike.%${sanitized}%`);
    }
  }

  switch (params.sort) {
    case 'price_asc':
      query = query.order('price', { ascending: true }).order('id', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false }).order('id', { ascending: false });
      break;
    case 'newest':
      query = query.order('created_at', { ascending: false }).order('id', { ascending: false });
      break;
    case 'featured':
    default:
      query = query
        .order('is_featured', { ascending: false })
        .order('stock_status', { ascending: true })
        .order('created_at', { ascending: false })
        .order('id', { ascending: false });
      break;
  }

  const { data, count, error } = await query.range(from, to);

  if (error) {
    return filterFallbackCatalog(params, safePage, safeSize, from, to);
  }

  const totalCount = count ?? 0;
  return {
    items: (data as Product[]) ?? [],
    totalCount,
    page: safePage,
    pageSize: safeSize,
    totalPages: Math.max(1, Math.ceil(totalCount / safeSize)),
    source: 'supabase',
  };
}

function filterFallbackCatalog(
  params: CatalogQueryParams,
  safePage: number,
  safeSize: number,
  from: number,
  to: number
): PaginatedResult<Product> {
  let rows = [...FALLBACK_PRODUCTS];

  if (params.categorySlug && params.categorySlug !== 'all') {
    rows = rows.filter((item) => item.category?.slug === params.categorySlug);
  }
  if (params.brands && params.brands.length > 0) {
    rows = rows.filter((item) => params.brands!.includes(item.brand));
  }
  const { min, max } = getBudgetBounds(params.budgetRange);
  if (min !== undefined) rows = rows.filter((item) => item.price >= min);
  if (max !== undefined) rows = rows.filter((item) => item.price <= max);

  if (params.condition && params.condition !== 'all') {
    rows = rows.filter((item) => item.condition === params.condition);
  }
  if (params.payment && params.payment !== 'all') {
    rows = rows.filter((item) => item.payment_options.includes(params.payment!));
  }
  if (params.inStockOnly) {
    rows = rows.filter((item) => item.stock_status === 'in_stock');
  }
  const q = params.search?.trim().toLowerCase();
  if (q) {
    rows = rows.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.specs.some((s) => `${s.label} ${s.value}`.toLowerCase().includes(q))
    );
  }

  switch (params.sort) {
    case 'price_asc':
      rows.sort((a, b) => a.price - b.price || a.id - b.id);
      break;
    case 'price_desc':
      rows.sort((a, b) => b.price - a.price || b.id - a.id);
      break;
    case 'newest':
      rows.sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id);
      break;
    case 'featured':
    default:
      rows.sort(
        (a, b) =>
          Number(b.is_featured) - Number(a.is_featured) ||
          a.stock_status.localeCompare(b.stock_status) ||
          b.id - a.id
      );
      break;
  }

  const totalCount = rows.length;
  return {
    items: rows.slice(from, to + 1),
    totalCount,
    page: safePage,
    pageSize: safeSize,
    totalPages: Math.max(1, Math.ceil(totalCount / safeSize)),
    source: 'demo',
  };
}

export interface SearchSuggestion {
  id: number;
  title: string;
  brand: string;
  price: number;
  stock_status: StockStatus;
  front_image_url: string;
}

export async function fetchSearchSuggestions(
  rawQuery: string,
  includeInactive = false
): Promise<SearchSuggestion[]> {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2) return [];

  if (!supabase) {
    const q = trimmed.toLowerCase();
    return FALLBACK_PRODUCTS.filter(
      (p) =>
        (includeInactive || p.is_active) &&
        (p.title.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
    )
      .slice(0, 6)
      .map((p) => ({
        id: p.id,
        title: p.title,
        brand: p.brand,
        price: p.price,
        stock_status: p.stock_status,
        front_image_url: p.front_image_url,
      }));
  }

  const sanitized = trimmed.replace(/[,%()]/g, ' ').trim();
  if (!sanitized) return [];

  let query = supabase
    .from('products')
    .select('id, title, brand, price, stock_status, front_image_url')
    .or(`title.ilike.%${sanitized}%,brand.ilike.%${sanitized}%`)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(6);

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data as SearchSuggestion[];
}

// ============================================================================
// Admin Service (Requires Authenticated Supabase User in public.admin_roles)
// ============================================================================

export async function verifyCurrentAdmin(): Promise<{ email: string; role: string } | null> {
  if (!supabase) return null;
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return null;

  const { data, error } = await supabase
    .from('admin_roles')
    .select('email, role')
    .eq('user_id', sessionData.session.user.id)
    .maybeSingle();

  if (error || !data) return null;
  return { email: data.email, role: data.role };
}

export async function signInAdmin(email: string, password: string): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: 'Supabase is not configured. Copy .env.example to .env and add your project credentials.' };
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return { error: error?.message ?? 'Invalid email or password.' };
  }

  const { data: roleRow, error: roleError } = await supabase
    .from('admin_roles')
    .select('role')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (roleError || !roleRow) {
    await supabase.auth.signOut();
    return { error: 'This account is authenticated, but does not have admin permissions in public.admin_roles.' };
  }
  return { error: null };
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchAdminProducts(params: {
  page: number;
  pageSize: number;
  search?: string;
  categoryId?: number | null;
}): Promise<PaginatedResult<Product>> {
  const safePage = Math.max(1, params.page);
  const safeSize = Math.max(1, params.pageSize);
  const from = (safePage - 1) * safeSize;
  const to = from + safeSize - 1;

  if (!supabase) {
    return { items: [], totalCount: 0, page: safePage, pageSize: safeSize, totalPages: 1, source: 'demo' };
  }

  let query = supabase
    .from('products')
    .select('*, category:categories(id, name, slug)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id', { ascending: false });

  if (params.categoryId) {
    query = query.eq('category_id', params.categoryId);
  }
  if (params.search?.trim()) {
    const q = params.search.trim().replace(/[,%()]/g, ' ');
    query = query.or(`title.ilike.%${q}%,brand.ilike.%${q}%`);
  }

  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error(error.message);
  const totalCount = count ?? 0;
  return {
    items: (data as Product[]) ?? [],
    totalCount,
    page: safePage,
    pageSize: safeSize,
    totalPages: Math.max(1, Math.ceil(totalCount / safeSize)),
    source: 'supabase',
  };
}

export async function saveProduct(
  payload: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'category'>,
  id?: number
): Promise<Product> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (id) {
    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', id)
      .select('*, category:categories(id, name, slug)')
      .single();
    if (error) throw new Error(error.message);
    return data as Product;
  }
  const { data, error } = await supabase
    .from('products')
    .insert(payload)
    .select('*, category:categories(id, name, slug)')
    .single();
  if (error) throw new Error(error.message);
  return data as Product;
}

export async function toggleProductStockStatus(id: number, nextStatus: StockStatus): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('products').update({ stock_status: nextStatus }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteProductById(id: number): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function uploadProductImage(file: File, folder: 'front' | 'back'): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('product-images').upload(fileName, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
  return data.publicUrl;
}

export async function fetchAllCategoriesAdmin(): Promise<Category[]> {
  if (!supabase) return FALLBACK_CATEGORIES;
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Category[]) ?? [];
}

export async function saveCategory(
  payload: Omit<Category, 'id' | 'created_at' | 'updated_at' | 'product_count'>,
  id?: number
): Promise<Category> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (id) {
    const { data, error } = await supabase.from('categories').update(payload).eq('id', id).select('*').single();
    if (error) throw new Error(error.message);
    return data as Category;
  }
  const { data, error } = await supabase.from('categories').insert(payload).select('*').single();
  if (error) throw new Error(error.message);
  return data as Category;
}

export async function deleteCategoryById(id: number): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchAllBranchesAdmin(): Promise<Branch[]> {
  if (!supabase) return FALLBACK_BRANCHES;
  const { data, error } = await supabase
    .from('branches')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Branch[]) ?? [];
}

export async function saveBranch(payload: Omit<Branch, 'id'>, id?: number): Promise<Branch> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (id) {
    const { data, error } = await supabase.from('branches').update(payload).eq('id', id).select('*').single();
    if (error) throw new Error(error.message);
    return data as Branch;
  }
  const { data, error } = await supabase.from('branches').insert(payload).select('*').single();
  if (error) throw new Error(error.message);
  return data as Branch;
}

export async function deleteBranchById(id: number): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('branches').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function updateStoreSettings(payload: Omit<StoreSettings, 'id'>): Promise<StoreSettings> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('store_settings')
    .update(payload)
    .eq('id', 1)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as StoreSettings;
}

export async function fetchAllReviewsAdmin(): Promise<CustomerReview[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as CustomerReview[]) ?? [];
}

export async function saveReview(
  payload: Omit<CustomerReview, 'id' | 'created_at' | 'updated_at'>,
  id?: number
): Promise<CustomerReview> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (id) {
    const { data, error } = await supabase
      .from('reviews')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as CustomerReview;
  }
  const { data, error } = await supabase.from('reviews').insert(payload).select('*').single();
  if (error) throw new Error(error.message);
  return data as CustomerReview;
}

export async function toggleReviewActive(id: number, isActive: boolean): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('reviews').update({ is_active: isActive }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteReviewById(id: number): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('reviews').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function uploadReviewImage(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const ext = file.name.split('.').pop()?.toLowerCase() || 'webp';
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const primaryPath = `screenshots/${uniqueName}`;
  const { error: primaryError } = await supabase.storage
    .from('review-images')
    .upload(primaryPath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (!primaryError) {
    const { data } = supabase.storage.from('review-images').getPublicUrl(primaryPath);
    return data.publicUrl;
  }

  // Fallback to existing product-images bucket if review-images bucket has not been created yet
  const fallbackPath = `reviews/${uniqueName}`;
  const { error: fallbackError } = await supabase.storage
    .from('product-images')
    .upload(fallbackPath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (fallbackError) {
    throw new Error(fallbackError.message || primaryError.message);
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(fallbackPath);
  return data.publicUrl;
}
