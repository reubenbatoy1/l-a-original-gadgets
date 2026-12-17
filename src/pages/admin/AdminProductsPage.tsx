import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { SearchAutocomplete } from '../../components/SearchAutocomplete';
import type { Category, Product, ProductCondition, ProductSpec, StockStatus } from '../../types/database';
import { formatPhp, slugify } from '../../data/fallbackData';
import {
  deleteProductById,
  fetchAdminProducts,
  fetchAllCategoriesAdmin,
  saveProduct,
  toggleProductStockStatus,
  uploadProductImage,
} from '../../services/catalogService';
import { PaginationControls } from '../../components/PaginationControls';
import {
  buildPcSpecs,
  extractPcCoreSpecs,
  isPcOrLaptopCategory,
} from '../../utils/specUtils';

interface PcCoreSpecsState {
  processor: string;
  ram: string;
  storage: string;
  displayGpu: string;
}

interface ProductFormState {
  id?: number;
  category_id: number;
  title: string;
  slug: string;
  brand: string;
  badge: string;
  condition: ProductCondition;
  price: string;
  srp_price: string;
  monthly_installment_text: string;
  stock_status: StockStatus;
  is_featured: boolean;
  is_active: boolean;
  description: string;
  pcCoreSpecs: PcCoreSpecsState;
  specRows: ProductSpec[];
  inclusionsText: string;
  payment_options: string[];
  front_image_url: string;
  back_image_url: string;
}

const ALL_PAYMENTS = ['COD', 'GGives', 'Skyro', 'Credit Card', 'GCash', 'Maya'];

const ACCESSORY_SPEC_PRESETS = [
  'Speed / Bandwidth',
  'Connectivity',
  'Length / Build',
  'Audio / Driver',
  'Resolution',
  'Material',
];

function createEmptyForm(defaultCategoryId: number, isPcCategory: boolean): ProductFormState {
  return {
    category_id: defaultCategoryId,
    title: '',
    slug: '',
    brand: 'HP',
    badge: 'On-Hand Bonifacio',
    condition: 'Grade A+ Tested',
    price: '',
    srp_price: '',
    monthly_installment_text: '',
    stock_status: 'in_stock',
    is_featured: false,
    is_active: true,
    description: '',
    pcCoreSpecs: {
      processor: '',
      ram: '',
      storage: '',
      displayGpu: '',
    },
    specRows: isPcCategory ? [] : [{ label: '', value: '' }],
    inclusionsText: 'Water-Resistant Backpack, Optical Mouse, Mousepad, Windows + Office Active',
    payment_options: ['COD', 'GGives', 'Skyro', 'Credit Card', 'GCash', 'Maya'],
    front_image_url: '',
    back_image_url: '',
  };
}

export function AdminProductsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<ProductFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingSide, setUploadingSide] = useState<'front' | 'back' | null>(null);

  const loadData = async (targetPage = page) => {
    setLoading(true);
    setError(null);
    try {
      const [cats, prodRes] = await Promise.all([
        fetchAllCategoriesAdmin(),
        fetchAdminProducts({
          page: targetPage,
          pageSize: 10,
          search,
          categoryId: categoryFilter,
        }),
      ]);
      setCategories(cats);
      setProducts(prodRes.items);
      setTotalCount(prodRes.totalCount);
      setTotalPages(prodRes.totalPages);
      setPage(prodRes.page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(1);
  }, [categoryFilter]);

  useEffect(() => {
    if (!editing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing]);

  const openEdit = (product: Product) => {
    const matchedCat =
      product.category ?? categories.find((c) => c.id === product.category_id) ?? null;
    const isPc = isPcOrLaptopCategory(matchedCat);
    const extracted = isPc ? extractPcCoreSpecs(product.specs) : null;

    setEditing({
      id: product.id,
      category_id: product.category_id,
      title: product.title,
      slug: product.slug,
      brand: product.brand,
      badge: product.badge,
      condition: product.condition,
      price: String(product.price),
      srp_price: product.srp_price ? String(product.srp_price) : '',
      monthly_installment_text: product.monthly_installment_text,
      stock_status: product.stock_status,
      is_featured: product.is_featured,
      is_active: product.is_active,
      description: product.description,
      pcCoreSpecs: extracted
        ? {
            processor: extracted.processor,
            ram: extracted.ram,
            storage: extracted.storage,
            displayGpu: extracted.displayGpu,
          }
        : { processor: '', ram: '', storage: '', displayGpu: '' },
      specRows: extracted
        ? extracted.extras
        : product.specs.length > 0
          ? product.specs.map((s) => ({ ...s }))
          : [{ label: '', value: '' }],
      inclusionsText: product.inclusions.join(', '),
      payment_options: product.payment_options,
      front_image_url: product.front_image_url,
      back_image_url: product.back_image_url,
    });
  };

  const handleToggleStock = async (product: Product) => {
    const nextStatus: StockStatus = product.stock_status === 'in_stock' ? 'sold_out' : 'in_stock';
    try {
      await toggleProductStockStatus(product.id, nextStatus);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, stock_status: nextStatus } : p))
      );
      setNotice(`Updated "${product.title}" to ${nextStatus === 'in_stock' ? 'In Stock' : 'Sold Out'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update stock status.');
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) return;
    try {
      await deleteProductById(product.id);
      setNotice(`Deleted "${product.title}".`);
      if (editing?.id === product.id) setEditing(null);
      await loadData(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete product.');
    }
  };

  const handleImageUpload = async (file: File, side: 'front' | 'back') => {
    if (!editing) return;
    setUploadingSide(side);
    setError(null);
    try {
      const publicUrl = await uploadProductImage(file, side);
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              [side === 'front' ? 'front_image_url' : 'back_image_url']: publicUrl,
            }
          : null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingSide(null);
    }
  };

  const handleCategoryChange = (nextCategoryId: number) => {
    if (!editing) return;
    const prevCat = categories.find((c) => c.id === Number(editing.category_id)) ?? null;
    const nextCat = categories.find((c) => c.id === nextCategoryId) ?? null;
    const wasPc = isPcOrLaptopCategory(prevCat);
    const willBePc = isPcOrLaptopCategory(nextCat);

    if (wasPc === willBePc) {
      setEditing({ ...editing, category_id: nextCategoryId });
      return;
    }

    if (wasPc && !willBePc) {
      const combined = buildPcSpecs(editing.pcCoreSpecs, editing.specRows);
      setEditing({
        ...editing,
        category_id: nextCategoryId,
        pcCoreSpecs: { processor: '', ram: '', storage: '', displayGpu: '' },
        specRows: combined.length > 0 ? combined : [{ label: '', value: '' }],
      });
      return;
    }

    const extracted = extractPcCoreSpecs(editing.specRows);
    setEditing({
      ...editing,
      category_id: nextCategoryId,
      pcCoreSpecs: {
        processor: extracted.processor,
        ram: extracted.ram,
        storage: extracted.storage,
        displayGpu: extracted.displayGpu,
      },
      specRows: extracted.extras,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const selectedCat = categories.find((c) => c.id === Number(editing.category_id)) ?? null;
      const isPc = isPcOrLaptopCategory(selectedCat);

      if (isPc) {
        const { processor, ram, storage, displayGpu } = editing.pcCoreSpecs;
        if (!processor.trim() || !ram.trim() || !storage.trim() || !displayGpu.trim()) {
          setError(
            'Please fill in all required core specs (Processor, RAM, Storage, and Display / GPU) for Laptops and PC / Desktops.'
          );
          setSaving(false);
          return;
        }
      }

      const finalSpecs: ProductSpec[] = isPc
        ? buildPcSpecs(editing.pcCoreSpecs, editing.specRows)
        : editing.specRows
            .map((row) => ({ label: row.label.trim(), value: row.value.trim() }))
            .filter((row) => row.label && row.value);

      const priceNum = Number(editing.price);
      const srpNum = editing.srp_price.trim() ? Number(editing.srp_price) : null;
      const computedSlug = editing.slug.trim() || `${slugify(editing.title)}-${Date.now().toString().slice(-4)}`;

      await saveProduct(
        {
          category_id: Number(editing.category_id),
          title: editing.title.trim(),
          slug: computedSlug,
          brand: editing.brand.trim(),
          badge: editing.badge.trim(),
          condition: editing.condition,
          price: Number.isFinite(priceNum) ? priceNum : 0,
          srp_price: srpNum !== null && Number.isFinite(srpNum) ? srpNum : null,
          monthly_installment_text: editing.monthly_installment_text.trim(),
          stock_status: editing.stock_status,
          is_featured: editing.is_featured,
          is_active: editing.is_active,
          description: editing.description.trim(),
          specs: finalSpecs,
          inclusions: editing.inclusionsText
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean),
          payment_options: editing.payment_options,
          front_image_url: editing.front_image_url.trim(),
          back_image_url: editing.back_image_url.trim(),
        },
        editing.id
      );

      setNotice(editing.id ? 'Product updated successfully.' : 'Product created successfully.');
      setEditing(null);
      await loadData(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-obsidian">Products Inventory</h1>
          <p className="mt-1 text-xs text-secondary">
            Manage Davao on-hand stock, direct supplier PHP pricing, and specs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const defaultCat = categories[0] ?? null;
            setEditing(createEmptyForm(defaultCat?.id ?? 1, isPcOrLaptopCategory(defaultCat)));
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-4 py-2.5 font-label text-xs font-bold text-on-primary shadow-xs hover:bg-primary"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-soft/70 px-4 py-3 text-xs font-semibold text-emerald-950">
          {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      {/* Search + Category Filter */}
      <div className="space-y-3 rounded-2xl border border-surface-container-high bg-surface-container-lowest p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadData(1);
          }}
          className="flex gap-2"
        >
          <SearchAutocomplete
            value={search}
            onChange={setSearch}
            onSubmit={() => loadData(1)}
            onSelectSuggestion={(item) => {
              setSearch(item.title);
              loadData(1);
            }}
            includeInactive
            placeholder="Search products by title or brand..."
            ariaLabel="Search admin products"
            inputClassName="w-full rounded-lg border border-surface-container-high bg-surface-container-low py-2 pr-3 pl-9 text-xs text-on-surface placeholder:text-secondary"
          />
          <button
            type="submit"
            className="rounded-lg bg-obsidian px-4 py-2 font-label text-xs font-bold text-white"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter(null)}
            className={`rounded-full px-3 py-1.5 font-label text-xs font-bold ${
              categoryFilter === null
                ? 'bg-primary-container text-on-primary'
                : 'bg-surface-container-low text-secondary hover:text-on-surface'
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryFilter(c.id)}
              className={`rounded-full px-3 py-1.5 font-label text-xs font-bold ${
                categoryFilter === c.id
                  ? 'bg-primary-container text-on-primary'
                  : 'bg-surface-container-low text-secondary hover:text-on-surface'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-surface-container-high bg-surface-container-lowest">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-surface-container bg-surface-container-low text-[11px] font-bold tracking-wider text-secondary uppercase">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-secondary">
                    Loading inventory...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-secondary">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-surface-container-low/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.front_image_url ? (
                          <img
                            src={product.front_image_url}
                            alt={product.title}
                            className="h-10 w-10 rounded-lg border border-surface-container-high object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-lg bg-surface-container" />
                        )}
                        <div>
                          <p className="font-bold text-on-surface">{product.title}</p>
                          <p className="text-[11px] text-secondary">
                            {product.brand} • {product.condition}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-secondary">
                      {product.category?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3 font-bold text-primary-container tabular-nums">
                      {formatPhp(product.price)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStock(product)}
                        className={`rounded-full px-2.5 py-1 font-label text-[11px] font-bold transition-colors ${
                          product.stock_status === 'in_stock'
                            ? 'bg-emerald-soft text-emerald-trust hover:bg-emerald-200'
                            : 'bg-surface-container text-obsidian hover:bg-surface-container-high'
                        }`}
                      >
                        {product.stock_status === 'in_stock' ? 'In Stock' : 'Sold Out'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="rounded-lg border border-surface-container-high px-2.5 py-1.5 font-label text-[11px] font-bold text-on-surface hover:bg-surface-container-low"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.title}`}
                          className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PaginationControls
        page={page}
        pageSize={10}
        totalCount={totalCount}
        totalPages={totalPages}
        onPageChange={(next) => loadData(next)}
      />

      {/* Editor Modal / Drawer */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-obsidian/60"
          role="dialog"
          aria-modal="true"
          aria-label="Product Editor"
        >
          <form
            onSubmit={handleSave}
            className="flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto bg-surface-container-lowest p-6 shadow-2xl"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-surface-container pb-3">
                <h2 className="font-display text-lg font-bold text-obsidian">
                  {editing.id ? `Edit Product: ${editing.title}` : 'Add New Product'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-surface-container-high p-2"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block font-label text-xs font-bold">Product Title</label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-xs font-bold">Brand</label>
                  <input
                    type="text"
                    required
                    value={editing.brand}
                    onChange={(e) => setEditing({ ...editing, brand: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-xs font-bold">Category</label>
                  <select
                    value={editing.category_id}
                    onChange={(e) => handleCategoryChange(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-xs font-bold">Price (PHP ₱)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-label text-xs font-bold">SRP Price (Optional)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editing.srp_price}
                    onChange={(e) => setEditing({ ...editing, srp_price: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-label text-xs font-bold">Stock Status</label>
                  <select
                    value={editing.stock_status}
                    onChange={(e) => setEditing({ ...editing, stock_status: e.target.value as StockStatus })}
                    className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="sold_out">Sold Out</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label text-xs font-bold">Condition</label>
                  <select
                    value={editing.condition}
                    onChange={(e) => setEditing({ ...editing, condition: e.target.value as ProductCondition })}
                    className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
                  >
                      <option value="Grade A+ Tested">Good as new + tested</option>
                    <option value="Brand New Sealed">Brand New Sealed</option>
                    <option value="Open-Box">Open-Box</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label text-xs font-bold">Badge Label</label>
                  <input
                    type="text"
                    value={editing.badge}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-xs font-bold">Installment Note</label>
                  <input
                    type="text"
                    value={editing.monthly_installment_text}
                    onChange={(e) => setEditing({ ...editing, monthly_installment_text: e.target.value })}
                    placeholder="e.g. ₱990/mo via Skyro"
                    className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-label text-xs font-bold">Description</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs"
                />
              </div>

              {(() => {
                const selectedCat =
                  categories.find((c) => c.id === Number(editing.category_id)) ?? null;
                const isPcCategory = isPcOrLaptopCategory(selectedCat);

                return (
                  <div className="space-y-3 rounded-xl border border-surface-container-high bg-surface-container-low/60 p-3.5">
                    {isPcCategory ? (
                      <>
                        <div>
                          <span className="block font-label text-xs font-bold text-obsidian">
                            Core PC / Laptop Specs (Required)
                          </span>
                          <p className="text-[11px] text-secondary">
                            Required for {selectedCat?.name ?? 'Laptops & PCs'}. Other details like Battery or OS are optional below.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="block font-label text-[11px] font-bold">
                              Processor (CPU) <span className="text-primary-container">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={editing.pcCoreSpecs.processor}
                              onChange={(e) =>
                                setEditing({
                                  ...editing,
                                  pcCoreSpecs: { ...editing.pcCoreSpecs, processor: e.target.value },
                                })
                              }
                              placeholder="e.g. Intel Core i5 10th Gen"
                              className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block font-label text-[11px] font-bold">
                              RAM <span className="text-primary-container">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={editing.pcCoreSpecs.ram}
                              onChange={(e) =>
                                setEditing({
                                  ...editing,
                                  pcCoreSpecs: { ...editing.pcCoreSpecs, ram: e.target.value },
                                })
                              }
                              placeholder="e.g. 16GB DDR4"
                              className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block font-label text-[11px] font-bold">
                              Storage <span className="text-primary-container">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={editing.pcCoreSpecs.storage}
                              onChange={(e) =>
                                setEditing({
                                  ...editing,
                                  pcCoreSpecs: { ...editing.pcCoreSpecs, storage: e.target.value },
                                })
                              }
                              placeholder="e.g. 256GB NVMe SSD"
                              className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block font-label text-[11px] font-bold">
                              Display / GPU <span className="text-primary-container">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={editing.pcCoreSpecs.displayGpu}
                              onChange={(e) =>
                                setEditing({
                                  ...editing,
                                  pcCoreSpecs: { ...editing.pcCoreSpecs, displayGpu: e.target.value },
                                })
                              }
                              placeholder='e.g. 14" FHD IPS / Intel UHD'
                              className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        </div>

                        <div className="border-t border-surface-container pt-2.5">
                          <div className="flex items-center justify-between">
                            <span className="font-label text-[11px] font-bold text-secondary">
                              Optional Specs (Battery, OS, Ports, etc.)
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setEditing({
                                  ...editing,
                                  specRows: [...editing.specRows, { label: '', value: '' }],
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-surface-container-high bg-surface-container-lowest px-2 py-1 font-label text-[11px] font-bold text-on-surface hover:bg-surface-container"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Add Optional Spec</span>
                            </button>
                          </div>

                          {editing.specRows.length > 0 && (
                            <div className="mt-2 space-y-2">
                              {editing.specRows.map((row, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={row.label}
                                    onChange={(e) => {
                                      const next = [...editing.specRows];
                                      next[idx] = { ...next[idx], label: e.target.value };
                                      setEditing({ ...editing, specRows: next });
                                    }}
                                    placeholder="e.g. Battery Health"
                                    className="w-2/5 rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                                  />
                                  <input
                                    type="text"
                                    value={row.value}
                                    onChange={(e) => {
                                      const next = [...editing.specRows];
                                      next[idx] = { ...next[idx], value: e.target.value };
                                      setEditing({ ...editing, specRows: next });
                                    }}
                                    placeholder="e.g. 5–6 Hrs Tested"
                                    className="flex-1 rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                                  />
                                  <button
                                    type="button"
                                    aria-label="Remove spec row"
                                    onClick={() =>
                                      setEditing({
                                        ...editing,
                                        specRows: editing.specRows.filter((_, i) => i !== idx),
                                      })
                                    }
                                    className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="block font-label text-xs font-bold text-obsidian">
                              Product Specifications (Flexible Attributes)
                            </span>
                            <p className="text-[11px] text-secondary">
                              CPU/RAM/Storage not required. Add attributes like Speed, Connectivity, Length, or Audio.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                specRows: [...editing.specRows, { label: '', value: '' }],
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-surface-container-high bg-surface-container-lowest px-2.5 py-1 font-label text-[11px] font-bold text-on-surface hover:bg-surface-container"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Add Spec</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {ACCESSORY_SPEC_PRESETS.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() =>
                                setEditing({
                                  ...editing,
                                  specRows: [
                                    ...editing.specRows.filter((r) => r.label.trim() || r.value.trim()),
                                    { label: preset, value: '' },
                                  ],
                                })
                              }
                              className="rounded-full border border-surface-container-high bg-surface-container-lowest px-2 py-0.5 font-label text-[10px] font-semibold text-secondary hover:border-primary-container hover:text-primary-container"
                            >
                              + {preset}
                            </button>
                          ))}
                        </div>

                        <div className="space-y-2">
                          {editing.specRows.map((row, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={row.label}
                                onChange={(e) => {
                                  const next = [...editing.specRows];
                                  next[idx] = { ...next[idx], label: e.target.value };
                                  setEditing({ ...editing, specRows: next });
                                }}
                                placeholder="Label (e.g. Bandwidth)"
                                className="w-2/5 rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                              />
                              <input
                                type="text"
                                value={row.value}
                                onChange={(e) => {
                                  const next = [...editing.specRows];
                                  next[idx] = { ...next[idx], value: e.target.value };
                                  setEditing({ ...editing, specRows: next });
                                }}
                                placeholder="Value (e.g. 18Gbps / 4K@60Hz)"
                                className="flex-1 rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                              />
                              <button
                                type="button"
                                aria-label="Remove spec row"
                                onClick={() =>
                                  setEditing({
                                    ...editing,
                                    specRows: editing.specRows.filter((_, i) => i !== idx),
                                  })
                                }
                                className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })()}

              <div>
                <label className="block font-label text-xs font-bold">Freebie Inclusions (comma-separated)</label>
                <input
                  type="text"
                  value={editing.inclusionsText}
                  onChange={(e) => setEditing({ ...editing, inclusionsText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs"
                />
              </div>

              <div>
                <span className="block font-label text-xs font-bold">Accepted Payment Options</span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {ALL_PAYMENTS.map((pay) => {
                    const checked = editing.payment_options.includes(pay);
                    return (
                      <label key={pay} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-container-high px-2.5 py-1 text-xs">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setEditing({
                              ...editing,
                              payment_options: checked
                                ? editing.payment_options.filter((x) => x !== pay)
                                : [...editing.payment_options, pay],
                            })
                          }
                        />
                        <span>{pay}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Front & Back Image Upload */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(['front', 'back'] as const).map((side) => {
                  const field = side === 'front' ? 'front_image_url' : 'back_image_url';
                  return (
                    <div key={side} className="rounded-xl border border-surface-container-high bg-surface-container-low p-3">
                      <span className="block font-label text-xs font-bold capitalize">{side} View Image</span>
                      <input
                        type="url"
                        value={editing[field]}
                        onChange={(e) => setEditing({ ...editing, [field]: e.target.value })}
                        placeholder="https://... or upload below"
                        className="mt-1.5 w-full rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                      />
                      <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-container-high bg-surface-container-lowest px-3 py-1.5 font-label text-[11px] font-bold hover:bg-surface-container">
                        <Upload className="h-3.5 w-3.5 text-primary-container" />
                        <span>{uploadingSide === side ? 'Uploading...' : `Upload ${side}`}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(file, side);
                          }}
                        />
                      </label>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-5 pt-1 text-xs font-semibold">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.is_featured}
                    onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                  />
                  <span>Featured on Home</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.is_active}
                    onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                  />
                  <span>Visible in Public Catalog</span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-surface-container pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-surface-container-high px-4 py-2.5 font-label text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-4 py-2.5 font-label text-xs font-bold text-on-primary hover:bg-primary disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
