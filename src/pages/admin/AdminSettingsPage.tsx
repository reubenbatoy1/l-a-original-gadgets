import { useEffect, useState } from 'react';
import { Moon, Save, Sun } from 'lucide-react';
import type { StoreSettings, ThemePreference } from '../../types/database';
import { fetchStorefrontBootstrap, updateStoreSettings } from '../../services/catalogService';
import { DEFAULT_STORE_SETTINGS } from '../../data/fallbackData';
import {
  applyDocumentTheme,
  resolveEffectiveTheme,
  setStoredStoreDefaultTheme,
} from '../../utils/themeUtils';

interface AdminSettingsPageProps {
  onStoreDefaultThemeChange?: (theme: ThemePreference) => void;
}

export function AdminSettingsPage({ onStoreDefaultThemeChange }: AdminSettingsPageProps) {
  const [form, setForm] = useState<Omit<StoreSettings, 'id'>>(DEFAULT_STORE_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStorefrontBootstrap().then((data) => setForm(data.settings));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    setError(null);
    try {
      const defaultTheme: ThemePreference = form.default_theme === 'dark' ? 'dark' : 'light';
      await updateStoreSettings({
        store_name: form.store_name.trim(),
        tagline: form.tagline.trim(),
        primary_hotline: form.primary_hotline.trim(),
        messenger_url: form.messenger_url.trim(),
        facebook_url: form.facebook_url.trim(),
        viber_number: form.viber_number.trim(),
        warranty_summary: form.warranty_summary.trim(),
        default_theme: defaultTheme,
      });
      setStoredStoreDefaultTheme(defaultTheme);
      applyDocumentTheme(resolveEffectiveTheme(defaultTheme));
      onStoreDefaultThemeChange?.(defaultTheme);
      setNotice('Store settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">Store &amp; Inquiry Settings</h1>
        <p className="mt-1 text-xs text-secondary">
          Configure the global hotline, Messenger link, and warranty summary displayed on the public storefront.
        </p>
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

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-surface-container-high bg-surface-container-lowest p-6"
      >
        <div>
          <label className="block font-label text-xs font-bold">Store Name</label>
          <input
            type="text"
            required
            value={form.store_name}
            onChange={(e) => setForm({ ...form, store_name: e.target.value })}
            className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block font-label text-xs font-bold">Tagline</label>
          <input
            type="text"
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-label text-xs font-bold">Primary Hotline</label>
            <input
              type="text"
              required
              value={form.primary_hotline}
              onChange={(e) => setForm({ ...form, primary_hotline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block font-label text-xs font-bold">Viber / Contact</label>
            <input
              type="text"
              value={form.viber_number}
              onChange={(e) => setForm({ ...form, viber_number: e.target.value })}
              className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>
        <div>
          <label className="block font-label text-xs font-bold">Messenger Inquiry URL</label>
          <input
            type="url"
            required
            value={form.messenger_url}
            onChange={(e) => setForm({ ...form, messenger_url: e.target.value })}
            className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block font-label text-xs font-bold">Official Facebook Page URL</label>
          <input
            type="url"
            value={form.facebook_url}
            onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
            className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block font-label text-xs font-bold">Warranty &amp; Aftersales Summary</label>
          <textarea
            rows={3}
            value={form.warranty_summary}
            onChange={(e) => setForm({ ...form, warranty_summary: e.target.value })}
            className="mt-1 w-full rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs"
          />
        </div>

        <div>
          <span className="block font-label text-xs font-bold">Default Customer Theme</span>
          <p className="mt-0.5 text-[11px] text-secondary">
            Sets the default storefront appearance for new visitors. Customers can still toggle Light or Dark mode on their own device.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {([
              { value: 'light', label: 'Light Mode', desc: 'Clean bright storefront', icon: Sun },
              { value: 'dark', label: 'Dark Mode', desc: 'Sleek low-glare navy', icon: Moon },
            ] as const).map((option) => {
              const Icon = option.icon;
              const active = (form.default_theme ?? 'light') === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setForm({ ...form, default_theme: option.value })}
                  aria-pressed={active}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-primary-container bg-primary-fixed/40 text-on-surface'
                      : 'border-surface-container-high bg-surface-container-low text-secondary hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? 'bg-primary-container text-on-primary'
                        : 'bg-surface-container-lowest text-secondary'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block font-label text-xs font-bold text-on-surface">
                      {option.label}
                    </span>
                    <span className="block text-[11px] text-secondary">{option.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-4 py-2.5 font-label text-xs font-bold text-on-primary hover:bg-primary disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
