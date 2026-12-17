import { useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import type { CustomerReview } from '../../types/database';
import {
  deleteReviewById,
  fetchAllReviewsAdmin,
  saveReview,
  toggleReviewActive,
  uploadReviewImage,
} from '../../services/catalogService';

interface ReviewFormState {
  id?: number;
  image_url: string;
  tag: string;
  display_order: string;
  is_active: boolean;
}

const SUGGESTED_TAGS = [
  'Laptop Buyer',
  'Installment Approved',
  'Branch Pickup',
  'Nationwide COD',
  'Desktop Setup',
];

function createEmptyForm(nextOrder: number): ReviewFormState {
  return {
    image_url: '',
    tag: 'Laptop Buyer',
    display_order: String(nextOrder),
    is_active: true,
  };
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<ReviewFormState | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllReviewsAdmin();
      setReviews(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  useEffect(() => {
    if (!editing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing]);

  const handleImageUpload = async (file: File) => {
    if (!editing) return;
    setUploading(true);
    setError(null);
    try {
      const publicUrl = await uploadReviewImage(file);
      setEditing((prev) => (prev ? { ...prev, image_url: publicUrl } : null));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload review screenshot.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.image_url.trim()) {
      setError('Please upload or provide a review screenshot image URL.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const orderNum = Number(editing.display_order);
      await saveReview(
        {
          image_url: editing.image_url.trim(),
          tag: editing.tag.trim(),
          display_order: Number.isFinite(orderNum) ? Math.trunc(orderNum) : 0,
          is_active: editing.is_active,
        },
        editing.id
      );
      setNotice(editing.id ? 'Review updated successfully.' : 'Review screenshot added.');
      setEditing(null);
      await loadReviews();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save review.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (review: CustomerReview) => {
    const nextActive = !review.is_active;
    try {
      await toggleReviewActive(review.id, nextActive);
      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? { ...r, is_active: nextActive } : r))
      );
      setNotice(`Review #${review.id} is now ${nextActive ? 'visible' : 'hidden'} on the storefront.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update review visibility.');
    }
  };

  const handleDelete = async (review: CustomerReview) => {
    if (!window.confirm('Delete this customer review screenshot? This cannot be undone.')) return;
    try {
      await deleteReviewById(review.id);
      setNotice('Review deleted.');
      if (editing?.id === review.id) setEditing(null);
      await loadReviews();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete review.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-obsidian">Customer Reviews</h1>
          <p className="mt-1 text-xs text-secondary">
            Upload real verified buyer feedback screenshots to display on the homepage carousel.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(createEmptyForm(reviews.length + 1))}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-4 py-2.5 font-label text-xs font-bold text-on-primary shadow-xs hover:bg-primary"
        >
          <Plus className="h-4 w-4" />
          <span>Add Review Screenshot</span>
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

      {loading ? (
        <div className="rounded-2xl border border-surface-container-high bg-surface-container-lowest p-10 text-center text-xs text-secondary">
          Loading customer reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-surface-container-high bg-surface-container-lowest p-10 text-center">
          <p className="font-display text-sm font-bold text-on-surface">No review screenshots uploaded yet</p>
          <p className="mt-1 text-xs text-secondary">
            Click &ldquo;Add Review Screenshot&rdquo; to upload verified buyer feedback from Facebook or Messenger.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-surface-container-high bg-surface-container-lowest p-3 shadow-xs"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-surface-container bg-surface-container-low">
                <img
                  src={review.image_url}
                  alt={review.tag || 'Customer review screenshot'}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
                <span
                  className={`absolute top-2 right-2 rounded-full px-2.5 py-0.5 font-label text-[10px] font-bold ${
                    review.is_active
                      ? 'bg-emerald-trust text-white'
                      : 'bg-obsidian/80 text-white'
                  }`}
                >
                  {review.is_active ? 'Visible' : 'Hidden'}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="inline-flex truncate rounded-full bg-primary-fixed/45 px-2.5 py-0.5 font-label text-[11px] font-semibold text-primary-container">
                  {review.tag || 'Verified Buyer'}
                </span>
                <span className="text-[11px] font-semibold text-secondary tabular-nums">
                  Order #{review.display_order}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-surface-container pt-3">
                <button
                  type="button"
                  onClick={() => handleToggleActive(review)}
                  className="inline-flex items-center gap-1 rounded-lg border border-surface-container-high px-2.5 py-1.5 font-label text-[11px] font-bold text-on-surface hover:bg-surface-container-low"
                >
                  {review.is_active ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-secondary" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5 text-emerald-trust" />
                      <span>Show</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        id: review.id,
                        image_url: review.image_url,
                        tag: review.tag,
                        display_order: String(review.display_order),
                        is_active: review.is_active,
                      })
                    }
                    className="rounded-lg border border-surface-container-high px-2.5 py-1.5 font-label text-[11px] font-bold text-on-surface hover:bg-surface-container-low"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(review)}
                    aria-label={`Delete review #${review.id}`}
                    className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Editor Drawer */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-obsidian/60"
          role="dialog"
          aria-modal="true"
          aria-label="Review Editor"
        >
          <form
            onSubmit={handleSave}
            className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-surface-container-lowest p-6 shadow-2xl"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-surface-container pb-3">
                <h2 className="font-display text-lg font-bold text-obsidian">
                  {editing.id ? 'Edit Review Screenshot' : 'Add Review Screenshot'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-surface-container-high p-2"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900">
                  {error}
                </div>
              )}

              <div className="rounded-xl border border-surface-container-high bg-surface-container-low p-3.5">
                <label className="block font-label text-xs font-bold">
                  Screenshot Image <span className="text-primary-container">*</span>
                </label>
                {editing.image_url && (
                  <div className="mt-2 aspect-[4/3] overflow-hidden rounded-lg border border-surface-container-high bg-white">
                    <img
                      src={editing.image_url}
                      alt="Review preview"
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
                <input
                  type="url"
                  required
                  value={editing.image_url}
                  onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                  placeholder="https://... or upload below"
                  className="mt-2 w-full rounded-lg border border-surface-container-high bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                />
                <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-container-high bg-surface-container-lowest px-3 py-1.5 font-label text-[11px] font-bold hover:bg-surface-container">
                  <Upload className="h-3.5 w-3.5 text-primary-container" />
                  <span>{uploading ? 'Uploading...' : 'Upload Screenshot'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) handleImageUpload(file);
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block font-label text-xs font-bold">
                  Category Tag (Optional)
                </label>
                <input
                  type="text"
                  value={editing.tag}
                  onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
                  placeholder="e.g. Laptop Buyer, Installment Approved"
                  className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SUGGESTED_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setEditing({ ...editing, tag })}
                      className={`rounded-full border px-2.5 py-0.5 font-label text-[11px] font-semibold transition-colors ${
                        editing.tag === tag
                          ? 'border-primary-container bg-primary-fixed/50 text-primary-container'
                          : 'border-surface-container-high bg-surface-container-low text-secondary hover:text-on-surface'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-label text-xs font-bold">Display Order</label>
                <input
                  type="number"
                  value={editing.display_order}
                  onChange={(e) => setEditing({ ...editing, display_order: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm tabular-nums"
                />
                <p className="mt-1 text-[11px] text-secondary">
                  Lower numbers appear first in the homepage carousel.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={editing.is_active}
                  onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                />
                <span>Visible on Storefront</span>
              </label>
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
                disabled={saving || uploading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-4 py-2.5 font-label text-xs font-bold text-on-primary hover:bg-primary disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Review'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
