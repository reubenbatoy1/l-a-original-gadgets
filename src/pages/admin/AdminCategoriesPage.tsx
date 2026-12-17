import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import type { Category } from '../../types/database';
import { slugify } from '../../data/fallbackData';
import { deleteCategoryById, fetchAllCategoriesAdmin, saveCategory } from '../../services/catalogService';

interface CategoryFormState {
  id?: number;
  name: string;
  slug: string;
  description: string;
  sort_order: string;
  is_active: boolean;
}

const EMPTY_FORM: CategoryFormState = {
  name: '',
  slug: '',
  description: '',
  sort_order: '0',
  is_active: true,
};

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await fetchAllCategoriesAdmin();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await saveCategory(
        {
          name: form.name.trim(),
          slug: form.slug.trim() || slugify(form.name),
          description: form.description.trim(),
          sort_order: Number(form.sort_order) || 0,
          is_active: form.is_active,
        },
        form.id
      );
      setNotice('Category saved.');
      setForm(EMPTY_FORM);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    setError(null);
    try {
      await deleteCategoryById(id);
      setNotice(`Deleted "${name}".`);
      if (form.id === id) setForm(EMPTY_FORM);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot delete category while products still reference it.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-obsidian">Product Categories</h1>
          <p className="mt-1 text-xs text-secondary">
            Add, organize, and manage public visibility for Davao catalog categories.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setForm(EMPTY_FORM)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-4 py-2.5 font-label text-xs font-bold text-on-primary hover:bg-primary"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Category</span>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-6">
          {loading ? (
            <p className="text-xs text-secondary">Loading categories...</p>
          ) : (
            categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() =>
                  setForm({
                    id: cat.id,
                    name: cat.name,
                    slug: cat.slug,
                    description: cat.description,
                    sort_order: String(cat.sort_order),
                    is_active: cat.is_active,
                  })
                }
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-colors ${
                  form.id === cat.id
                    ? 'border-primary-container bg-primary-fixed/20'
                    : 'border-surface-container-high bg-surface-container-lowest hover:bg-surface-container-low'
                }`}
              >
                <div>
                  <p className="font-display text-sm font-bold text-on-surface">{cat.name}</p>
                  <p className="text-[11px] text-secondary">
                    /{cat.slug} • {cat.is_active ? 'Visible' : 'Hidden'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(cat.id, cat.name);
                  }}
                  aria-label={`Delete ${cat.name}`}
                  className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-surface-container-high bg-surface-container-lowest p-5 lg:col-span-6"
        >
          <h2 className="font-display text-base font-bold text-obsidian">
            {form.id ? `Edit Category: ${form.name}` : 'Add Category'}
          </h2>
          <div>
            <label className="block font-label text-xs font-bold">Category Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label text-xs font-bold">Slug</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated"
                className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-label text-xs font-bold">Sort Order</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block font-label text-xs font-bold">Short Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            <span>Show in Public Catalog</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-4 py-2.5 font-label text-xs font-bold text-on-primary hover:bg-primary disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Category'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
