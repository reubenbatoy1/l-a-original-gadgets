import type { ThemePreference } from '../types/database';

export const CUSTOMER_THEME_OVERRIDE_KEY = 'la_customer_theme_override';
export const STORE_DEFAULT_THEME_KEY = 'la_store_default_theme';

export function getCustomerThemeOverride(): ThemePreference | null {
  try {
    const val = localStorage.getItem(CUSTOMER_THEME_OVERRIDE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function setCustomerThemeOverride(theme: ThemePreference | null): void {
  try {
    if (theme === null) {
      localStorage.removeItem(CUSTOMER_THEME_OVERRIDE_KEY);
    } else {
      localStorage.setItem(CUSTOMER_THEME_OVERRIDE_KEY, theme);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function setStoredStoreDefaultTheme(theme: ThemePreference): void {
  try {
    localStorage.setItem(STORE_DEFAULT_THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function resolveEffectiveTheme(storeDefault?: ThemePreference): ThemePreference {
  const override = getCustomerThemeOverride();
  if (override) return override;
  if (storeDefault === 'dark' || storeDefault === 'light') return storeDefault;
  try {
    const cached = localStorage.getItem(STORE_DEFAULT_THEME_KEY);
    if (cached === 'dark' || cached === 'light') return cached;
  } catch {
    // Ignore
  }
  return 'light';
}

export function applyDocumentTheme(theme: ThemePreference): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.dataset.theme = 'dark';
  } else {
    root.classList.remove('dark');
    root.dataset.theme = 'light';
  }
}
