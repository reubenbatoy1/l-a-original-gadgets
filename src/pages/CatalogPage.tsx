import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  Gift,
  LayoutGrid,
  List,
  MessageCircle,
  Phone,
  RotateCcw,
  SlidersHorizontal,
  Store,
  X,
} from 'lucide-react';
import { SearchAutocomplete } from '../components/SearchAutocomplete';
import type { Branch, CatalogSort, Category, PaginatedResult, Product, StoreSettings } from '../types/database';
import { fetchPaginatedCatalog } from '../services/catalogService';
import { buildPhoneHref } from '../data/fallbackData';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { PaginationControls } from '../components/PaginationControls';

interface CatalogPageProps {
  settings: StoreSettings;
  categories: Category[];
  branches: Branch[];
}

const PAGE_SIZE = 12;
const VERIFIED_BRANDS = ['HP', 'Lenovo', 'Dell', 'Apple', 'ASUS', 'Samsung', 'AOC', 'Epson', 'Logitech', 'UGREEN', 'Redragon'];
const BUDGET_OPTIONS = [
  { value: 'all', label: 'All Budgets (PHP)' },
  { value: 'under_1000', label: 'Under ₱1,000 (Cables / Inks)' },
  { value: '1000_5000', label: '₱1,000 – ₱5,000 (Monitors / Audio)' },
  { value: '5000_15000', label: '₱5,000 – ₱15,000 (Laptops / Mini PCs)' },
  { value: '15000_30000', label: '₱15,000 – ₱30,000 (Smart TVs / Touch)' },
  { value: 'above_30000', label: 'Above ₱30,000 (High-End Rigs)' },
];
const CONDITION_OPTIONS = ['all', 'Grade A+ Tested', 'Brand New Sealed', 'Open-Box'];
const PAYMENT_OPTIONS = ['all', 'COD', 'GGives', 'Skyro', 'Credit Card', 'GCash', 'Maya'];

export function CatalogPage({ settings, categories, branches }: CatalogPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  const categorySlug = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('q') || '';
  const sort = (searchParams.get('sort') as CatalogSort) || 'featured';
  const budgetRange = searchParams.get('budget') || 'all';
  const condition = searchParams.get('condition') || 'all';
  const payment = searchParams.get('payment') || 'all';
  const inStockOnly = searchParams.get('instock') === '1';
  const brandsParam = searchParams.get('brands') || '';
  const selectedBrands = brandsParam ? brandsParam.split(',').filter(Boolean) : [];
  const page = Math.max(1, Number(searchParams.get('page') || '1') || 1);

  const [searchDraft, setSearchDraft] = useState(searchQuery);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PaginatedResult<Product>>({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 1,
    source: 'supabase',
  });

  useEffect(() => {
    setSearchDraft(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchPaginatedCatalog({
      page,
      pageSize: PAGE_SIZE,
      search: searchQuery,
      categorySlug,
      brands: selectedBrands,
      budgetRange,
      condition,
      payment,
      inStockOnly,
      sort,
    })
      .then((res) => {
        if (!cancelled) {
          setResult(res);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load catalog.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [page, searchQuery, categorySlug, brandsParam, budgetRange, condition, payment, inStockOnly, sort]);

  const updateParam = (updates: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === 'all') {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    if (resetPage) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const toggleBrand = (brand: string) => {
    const exists = selectedBrands.includes(brand);
    const nextBrands = exists
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];
    updateParam({ brands: nextBrands.length > 0 ? nextBrands.join(',') : null });
  };

  const resetAllFilters = () => {
    setSearchDraft('');
    setSearchParams(new URLSearchParams());
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam({ q: searchDraft.trim() || null });
  };

  const handlePageChange = (nextPage: number) => {
    updateParam({ page: nextPage <= 1 ? null : String(nextPage) }, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const mainBranch = branches.find((b) => b.is_main) ?? branches[0];
  const activeFilterCount =
    (categorySlug !== 'all' ? 1 : 0) +
    selectedBrands.length +
    (budgetRange !== 'all' ? 1 : 0) +
    (condition !== 'all' ? 1 : 0) +
    (payment !== 'all' ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const filterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-on-surface">Filter Catalog</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1 font-label text-xs font-bold text-primary-container hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      {/* Categories */}
      <div>
        <h3 className="font-display text-xs font-bold tracking-wider text-secondary uppercase">
          Categories
        </h3>
        <div className="mt-2.5 space-y-1">
          <button
            type="button"
            onClick={() => updateParam({ category: null })}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
              categorySlug === 'all'
                ? 'bg-primary-container text-on-primary'
                : 'text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span>All Products</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam({ category: cat.slug })}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
                categorySlug === cat.slug
                  ? 'bg-primary-container text-on-primary'
                  : 'text-on-surface hover:bg-surface-container-low'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              {typeof cat.product_count === 'number' && (
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                    categorySlug === cat.slug
                      ? 'bg-white/20 text-white'
                      : 'bg-surface-container text-secondary'
                  }`}
                >
                  {cat.product_count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-surface-container pt-4">
        <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-on-surface">
          <span>On-Hand In-Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => updateParam({ instock: e.target.checked ? '1' : null })}
            className="h-4 w-4 rounded border-surface-container-high accent-primary-container"
          />
        </label>
      </div>

      {/* Brands */}
      <div className="border-t border-surface-container pt-4">
        <h3 className="font-display text-xs font-bold tracking-wider text-secondary uppercase">
          Top Verified Brands
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {VERIFIED_BRANDS.map((brand) => {
            const active = selectedBrands.includes(brand);
            return (
              <button
                key={brand}
                type="button"
                onClick={() => toggleBrand(brand)}
                className={`rounded-full px-2.5 py-1 font-label text-[11px] font-bold transition-colors ${
                  active
                    ? 'bg-obsidian text-white'
                    : 'border border-surface-container-high bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Budget */}
      <div className="border-t border-surface-container pt-4">
        <label htmlFor="budget-select" className="block font-display text-xs font-bold tracking-wider text-secondary uppercase">
          Price Budget (PHP)
        </label>
        <select
          id="budget-select"
          value={budgetRange}
          onChange={(e) => updateParam({ budget: e.target.value })}
          className="mt-2 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs font-semibold text-on-surface"
        >
          {BUDGET_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Condition */}
      <div className="border-t border-surface-container pt-4">
        <label htmlFor="condition-select" className="block font-display text-xs font-bold tracking-wider text-secondary uppercase">
          Tested Condition
        </label>
        <select
          id="condition-select"
          value={condition}
          onChange={(e) => updateParam({ condition: e.target.value })}
          className="mt-2 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs font-semibold text-on-surface"
        >
          {CONDITION_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'all' ? 'All Conditions' : opt}
            </option>
          ))}
        </select>
      </div>

      {/* Payment */}
      <div className="border-t border-surface-container pt-4">
        <label htmlFor="payment-select" className="block font-display text-xs font-bold tracking-wider text-secondary uppercase">
          Installments &amp; Payments
        </label>
        <select
          id="payment-select"
          value={payment}
          onChange={(e) => updateParam({ payment: e.target.value })}
          className="mt-2 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs font-semibold text-on-surface"
        >
          {PAYMENT_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'all' ? 'All Payment Options' : opt}
            </option>
          ))}
        </select>
      </div>

      {/* Bonifacio Main Branch Card */}
      <div className="rounded-xl border border-outline-variant bg-primary-fixed/25 p-4 text-xs">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-primary">
          <Store className="h-4 w-4" />
          <span>Bonifacio Main Branch</span>
        </div>
        <p className="mt-1.5 leading-relaxed text-secondary">
          Want to test units in person? Visit {mainBranch?.address ?? 'Bonifacio St, Poblacion District, Davao City'}.
        </p>
      </div>
    </div>
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs font-medium text-secondary">
        <Link to="/#home" className="hover:text-primary">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-on-surface">Inventory Catalog</span>
      </nav>

      {/* Catalog Header */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-surface-container-high bg-surface-container-lowest p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-obsidian sm:text-3xl">
            Full Product Catalog &amp; Inventory
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-secondary">
            Real-time on-hand gadgets ready for same-day pickup across our 5 Mindanao branches or door-to-door COD delivery.
          </p>
        </div>
        <a
          href={settings.messenger_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-3 font-label text-xs font-bold text-on-primary transition-colors hover:bg-primary"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Live Chat with Davao Stock Desk</span>
        </a>
      </div>

      {/* Quick Category Pills (Mobile & Desktop) */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2" role="region" aria-label="Quick category filter">
        <button
          type="button"
          onClick={() => updateParam({ category: null })}
          className={`shrink-0 rounded-full px-3.5 py-2 font-label text-xs font-bold transition-colors ${
            categorySlug === 'all'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'border border-surface-container-high bg-surface-container-lowest text-secondary hover:text-on-surface'
          }`}
        >
          All Gadgets
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => updateParam({ category: cat.slug })}
            className={`shrink-0 rounded-full px-3.5 py-2 font-label text-xs font-bold transition-colors ${
              categorySlug === cat.slug
                ? 'bg-primary text-on-primary shadow-xs'
                : 'border border-surface-container-high bg-surface-container-lowest text-secondary hover:text-on-surface'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search + Sort + Mobile Filter Toolbar */}
      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-surface-container-high bg-surface-container-lowest p-4 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-2">
          <SearchAutocomplete
            value={searchDraft}
            onChange={setSearchDraft}
            onSubmit={(q) => updateParam({ q: q.trim() || null })}
            placeholder="Search model, brand, CPU, or accessory (e.g. ThinkPad, EcoTank, 100Hz)..."
            ariaLabel="Search gadgets"
          />
          <button
            type="submit"
            className="rounded-lg bg-obsidian px-4 py-2.5 font-label text-xs font-bold text-white transition-colors hover:bg-primary-container"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 font-label text-xs font-bold text-on-surface lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-primary-container" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-primary-container px-1.5 py-0.5 text-[10px] text-white tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => updateParam({ sort: e.target.value })}
            className="rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 text-xs font-semibold text-on-surface"
          >
            <option value="featured">Sort: Featured &amp; Best Value</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newly Arrived (Davao Hub)</option>
          </select>

          <div className="hidden items-center rounded-lg border border-surface-container-high bg-surface-container-low p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`rounded-md p-2 ${viewMode === 'grid' ? 'bg-surface-container-lowest text-primary shadow-xs' : 'text-secondary'}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`rounded-md p-2 ${viewMode === 'list' ? 'bg-surface-container-lowest text-primary shadow-xs' : 'text-secondary'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Sidebar + Results */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-surface-container-high bg-surface-container-lowest p-5 shadow-xs">
            {filterPanelContent}
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-soft/50 px-4 py-2.5 text-xs font-medium text-amber-950">
            <span className="inline-flex items-center gap-1.5">
              <Gift className="h-4 w-4 text-amber-gold" />
              <span>Free Bag + Optical Mouse + Mousepad + Windows &amp; Office on all laptops</span>
            </span>
            <span className="font-bold tabular-nums">
              {result.totalCount} {result.totalCount === 1 ? 'gadget' : 'gadgets'} matched
            </span>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-96 animate-pulse rounded-2xl border border-surface-container-high bg-surface-container-lowest p-4"
                >
                  <div className="aspect-[4/3] rounded-xl bg-surface-container" />
                  <div className="mt-4 h-4 w-2/3 rounded bg-surface-container" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-surface-container" />
                  <div className="mt-6 h-9 rounded-lg bg-surface-container" />
                </div>
              ))}
            </div>
          ) : result.items.length === 0 ? (
            <div className="rounded-2xl border border-surface-container-high bg-surface-container-lowest p-10 text-center">
              <h2 className="font-display text-xl font-bold text-on-surface">
                No matching gadgets found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-secondary">
                Try clearing one of your active filters or ask our Bonifacio stock desk directly—we receive weekly shipments across Mindanao.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="rounded-lg bg-obsidian px-4 py-2.5 font-label text-xs font-bold text-white hover:bg-primary-container"
                >
                  Reset All Filters
                </button>
                <a
                  href={settings.messenger_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-surface-container-high px-4 py-2.5 font-label text-xs font-bold text-on-surface hover:bg-surface-container-low"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-trust" />
                  <span>Ask Stock Manager</span>
                </a>
              </div>
            </div>
          ) : (
            <div
              className={
                viewMode === 'list'
                  ? 'space-y-4'
                  : 'grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3'
              }
            >
              {result.items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  settings={settings}
                  layout={viewMode}
                  onInspect={setInspectedProduct}
                />
              ))}
            </div>
          )}

          <PaginationControls
            page={result.page}
            pageSize={result.pageSize}
            totalCount={result.totalCount}
            totalPages={result.totalPages}
            onPageChange={handlePageChange}
          />

          {/* Bulk Order Banner */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary p-6 text-white shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div>
              <h2 className="font-display text-lg font-bold sm:text-xl">
                Need 10+ Units or Custom RAM / SSD Upgrades?
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-primary-fixed/90 sm:text-sm">
                Direct bulk shipments arrive weekly at our Bonifacio Main Branch for schools, BPOs, and offices.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={settings.messenger_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest px-5 py-2.5 font-label text-xs font-bold text-primary shadow-xs transition-colors hover:bg-primary-fixed/90"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Request Bulk Quote via Messenger</span>
              </a>
              <a
                href={buildPhoneHref(settings.primary_hotline)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 font-label text-xs font-bold text-white transition-colors hover:bg-white/15 tabular-nums"
              >
                <Phone className="h-4 w-4" />
                <span>{settings.primary_hotline}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-obsidian/60 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Davao Inventory"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="h-full w-full max-w-sm overflow-y-auto bg-surface-container-lowest p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-surface-container pb-3">
              <span className="font-display text-base font-bold text-on-surface">
                Filter Davao Inventory
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-lg border border-surface-container-high p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterPanelContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-lg bg-primary-container py-3 font-label text-sm font-bold text-on-primary"
            >
              Show {result.totalCount} Items
            </button>
          </div>
        </div>
      )}

      <ProductDetailModal
        product={inspectedProduct}
        settings={settings}
        onClose={() => setInspectedProduct(null)}
      />
    </main>
  );
}
