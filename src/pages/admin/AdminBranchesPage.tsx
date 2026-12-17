import { useEffect, useState } from 'react';
import { Building2, ExternalLink, MapPin, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import type { Branch } from '../../types/database';
import { slugify } from '../../data/fallbackData';
import { deleteBranchById, fetchAllBranchesAdmin, saveBranch } from '../../services/catalogService';

interface BranchFormState {
  id?: number;
  name: string;
  slug: string;
  city: string;
  badge_label: string;
  address: string;
  hours: string;
  phone: string;
  maps_url: string;
  messenger_url: string;
  is_main: boolean;
  is_active: boolean;
  sort_order: string;
}

const EMPTY_BRANCH: BranchFormState = {
  name: '',
  slug: '',
  city: '',
  badge_label: '',
  address: '',
  hours: 'Mon–Sat: 9:00 AM – 6:00 PM',
  phone: '0953 491 6172',
  maps_url: '',
  messenger_url: 'https://m.me/LAOriginalGadgetsDavao',
  is_main: false,
  is_active: true,
  sort_order: '0',
};

export function AdminBranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [form, setForm] = useState<BranchFormState>(EMPTY_BRANCH);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadBranches = async () => {
    setLoading(true);
    try {
      const data = await fetchAllBranchesAdmin();
      setBranches(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load branches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  const selectBranch = (branch: Branch) => {
    setForm({
      id: branch.id,
      name: branch.name,
      slug: branch.slug,
      city: branch.city,
      badge_label: branch.badge_label,
      address: branch.address,
      hours: branch.hours,
      phone: branch.phone,
      maps_url: branch.maps_url,
      messenger_url: branch.messenger_url,
      is_main: branch.is_main,
      is_active: branch.is_active,
      sort_order: String(branch.sort_order),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await saveBranch(
        {
          name: form.name.trim(),
          slug: form.slug.trim() || slugify(form.city || form.name),
          city: form.city.trim(),
          badge_label: form.badge_label.trim(),
          address: form.address.trim(),
          hours: form.hours.trim(),
          phone: form.phone.trim(),
          maps_url: form.maps_url.trim(),
          messenger_url: form.messenger_url.trim(),
          latitude: null,
          longitude: null,
          is_main: form.is_main,
          is_active: form.is_active,
          sort_order: Number(form.sort_order) || 0,
        },
        form.id
      );
      setNotice('Branch saved successfully.');
      setForm(EMPTY_BRANCH);
      await loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save branch.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete branch "${name}"?`)) return;
    try {
      await deleteBranchById(id);
      setNotice(`Deleted "${name}".`);
      if (form.id === id) setForm(EMPTY_BRANCH);
      await loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete branch.');
    }
  };

  const activeCount = branches.filter((b) => b.is_active).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-obsidian">
            Branches &amp; Store Locations
          </h1>
          <p className="mt-1 text-xs text-secondary">
            Manage Davao &amp; Mindanao pickup hubs, showroom hours, hotlines, and Google Maps links.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setForm(EMPTY_BRANCH)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 font-label text-xs font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Branch</span>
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

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Branch List Card */}
        <div className="overflow-hidden rounded-2xl border border-surface-container-high bg-surface-container-lowest shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between border-b border-surface-container px-5 py-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              <h2 className="font-display text-sm font-bold text-obsidian">
                Davao &amp; Mindanao Branches
              </h2>
            </div>
            <span className="rounded-full bg-primary-fixed/70 px-2.5 py-0.5 font-label text-[11px] font-bold text-on-primary-fixed tabular-nums">
              {activeCount} Active
            </span>
          </div>

          <div className="divide-y divide-surface-container">
            {loading ? (
              <p className="p-5 text-xs text-secondary">Loading branches...</p>
            ) : branches.length === 0 ? (
              <p className="p-5 text-xs text-secondary">No branches found.</p>
            ) : (
              branches.map((branch) => {
                const selected = form.id === branch.id;
                return (
                  <div
                    key={branch.id}
                    onClick={() => selectBranch(branch)}
                    className={`cursor-pointer px-5 py-4 transition-colors ${
                      selected ? 'bg-primary-fixed/25' : 'hover:bg-surface-container-low/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold text-obsidian">
                            {branch.name}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-label text-[10px] font-bold ${
                              branch.is_active
                                ? 'bg-secondary-container text-on-secondary-container'
                                : 'bg-surface-container text-secondary'
                            }`}
                          >
                            {branch.is_active ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-secondary">{branch.address}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            selectBranch(branch);
                          }}
                          aria-label={`Edit ${branch.name}`}
                          className="rounded-lg p-1.5 text-secondary transition-colors hover:bg-surface-container hover:text-obsidian"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(branch.id, branch.name);
                          }}
                          aria-label={`Delete ${branch.name}`}
                          className="rounded-lg p-1.5 text-secondary transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Edit Branch & Google Maps Link */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-surface-container-high bg-surface-container-lowest p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-surface-container pb-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <h2 className="font-display text-base font-bold text-obsidian">
                {form.id ? `Edit Branch: ${form.name}` : 'Add New Branch'}
              </h2>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 font-label text-[11px] font-bold ${
                form.is_active
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-surface-container text-secondary'
              }`}
            >
              {form.is_active ? 'Active' : 'Hidden'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-label text-xs font-bold text-on-surface">Branch Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Bonifacio Main Branch"
                className="mt-1.5 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-on-surface">City / Tab Label</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Bonifacio Davao City"
                className="mt-1.5 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-label text-xs font-bold text-on-surface">Store Address</label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Full street address, district, city"
                className="mt-1.5 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-on-surface">Showroom Hours</label>
              <input
                type="text"
                required
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-on-surface">Direct Hotline</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 text-sm tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="block font-label text-xs font-bold text-on-surface">
                  Google Maps Link
                </label>
                {form.maps_url && (
                  <a
                    href={form.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-[11px] font-bold text-primary hover:underline"
                  >
                    <span>Test Link</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <input
                type="url"
                value={form.maps_url}
                onChange={(e) => setForm({ ...form, maps_url: e.target.value })}
                placeholder="https://maps.google.com/?q=..."
                className="mt-1.5 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-label text-xs font-bold text-on-surface">Messenger URL</label>
              <input
                type="url"
                value={form.messenger_url}
                onChange={(e) => setForm({ ...form, messenger_url: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 text-xs"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-5 text-xs font-semibold text-on-surface">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_main}
                onChange={(e) => setForm({ ...form, is_main: e.target.checked })}
                className="accent-primary"
              />
              <span>Main Service Center</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="accent-primary"
              />
              <span>Visible on Storefront</span>
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-surface-container pt-4">
            {form.id ? (
              <button
                type="button"
                onClick={() => handleDelete(form.id!, form.name)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-fixed/70 px-4 py-2.5 font-label text-xs font-bold text-on-primary-fixed transition-colors hover:bg-primary-fixed"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Branch</span>
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 font-label text-xs font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Branch'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
