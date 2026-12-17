import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  DEFAULT_STORE_SETTINGS,
  FALLBACK_BRANCHES,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
} from './data/fallbackData';
import { fetchStorefrontBootstrap, type StorefrontBootstrap } from './services/catalogService';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import type { ThemePreference } from './types/database';
import {
  applyDocumentTheme,
  getCustomerThemeOverride,
  setCustomerThemeOverride,
  setStoredStoreDefaultTheme,
} from './utils/themeUtils';

const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminLayout = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminBranchesPage = lazy(() =>
  import('./pages/admin/AdminBranchesPage').then((m) => ({ default: m.AdminBranchesPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminReviewsPage = lazy(() =>
  import('./pages/admin/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage }))
);

function PublicShell({
  bootstrap,
  effectiveTheme,
  onSelectTheme,
  children,
}: {
  bootstrap: StorefrontBootstrap;
  effectiveTheme: ThemePreference;
  onSelectTheme: (theme: ThemePreference) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar
        settings={bootstrap.settings}
        isDemoMode={bootstrap.source === 'demo'}
        effectiveTheme={effectiveTheme}
        onSelectTheme={onSelectTheme}
      />
      <div className="flex-1">{children}</div>
      <Footer settings={bootstrap.settings} branches={bootstrap.branches} />
      <MobileBottomNav settings={bootstrap.settings} />
    </div>
  );
}

function AdminFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface text-sm font-medium text-secondary">
      Loading admin portal...
    </div>
  );
}

export function App() {
  const [bootstrap, setBootstrap] = useState<StorefrontBootstrap>({
    settings: DEFAULT_STORE_SETTINGS,
    branches: FALLBACK_BRANCHES,
    categories: FALLBACK_CATEGORIES,
    featuredProducts: FALLBACK_PRODUCTS.filter((p) => p.is_featured).slice(0, 4),
    reviews: [],
    totalActiveProducts: FALLBACK_PRODUCTS.length,
    source: 'demo',
  });
  const [themeOverride, setThemeOverride] = useState<ThemePreference | null>(() =>
    getCustomerThemeOverride()
  );

  const storeDefaultTheme: ThemePreference =
    bootstrap.settings.default_theme === 'dark' ? 'dark' : 'light';
  const effectiveTheme: ThemePreference = themeOverride ?? storeDefaultTheme;

  useEffect(() => {
    fetchStorefrontBootstrap().then(setBootstrap);
  }, []);

  useEffect(() => {
    if (bootstrap.source === 'supabase') {
      setStoredStoreDefaultTheme(storeDefaultTheme);
    }
    applyDocumentTheme(effectiveTheme);
  }, [bootstrap.source, storeDefaultTheme, effectiveTheme]);

  const handleSelectTheme = (next: ThemePreference) => {
    setCustomerThemeOverride(next);
    setThemeOverride(next);
  };

  return (
    <BrowserRouter>
      <Suspense fallback={<AdminFallback />}>
        <Routes>
          <Route
            path="/"
            element={
              <PublicShell
                bootstrap={bootstrap}
                effectiveTheme={effectiveTheme}
                onSelectTheme={handleSelectTheme}
              >
                <HomePage
                  settings={bootstrap.settings}
                  branches={bootstrap.branches}
                  featuredProducts={bootstrap.featuredProducts}
                  reviews={bootstrap.reviews}
                  totalActiveProducts={bootstrap.totalActiveProducts}
                />
              </PublicShell>
            }
          />
          <Route
            path="/catalog"
            element={
              <PublicShell
                bootstrap={bootstrap}
                effectiveTheme={effectiveTheme}
                onSelectTheme={handleSelectTheme}
              >
                <CatalogPage
                  settings={bootstrap.settings}
                  categories={bootstrap.categories}
                  branches={bootstrap.branches}
                />
              </PublicShell>
            }
          />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/products" replace />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="branches" element={<AdminBranchesPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route
              path="settings"
              element={
                <AdminSettingsPage
                  onStoreDefaultThemeChange={(default_theme) =>
                    setBootstrap((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, default_theme },
                    }))
                  }
                />
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
