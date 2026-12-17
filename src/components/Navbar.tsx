import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, Moon, Phone, Sun, X } from 'lucide-react';
import type { StoreSettings, ThemePreference } from '../types/database';
import { buildPhoneHref } from '../data/fallbackData';
import { useHomeNavigation } from '../utils/useHomeNavigation';

interface NavbarProps {
  settings: StoreSettings;
  isDemoMode?: boolean;
  effectiveTheme: ThemePreference;
  onSelectTheme: (theme: ThemePreference) => void;
}

export function Navbar({
  settings,
  isDemoMode,
  effectiveTheme,
  onSelectTheme,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isCatalog = location.pathname.startsWith('/catalog');
  const handleHomeClick = useHomeNavigation();

  return (
    <header className="sticky top-0 z-40 border-b border-surface-container bg-surface-container-lowest/95 backdrop-blur-sm">
      {isDemoMode && (
        <div className="border-b border-amber-200 bg-amber-soft/70 px-4 py-1.5 text-center text-xs font-medium text-amber-950">
          Preview catalog active — connect your Supabase keys in <code className="font-mono font-semibold">.env</code> to load live inventory.
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 lg:px-10">
        <Link
          to="/#home"
          onClick={(e) => handleHomeClick(e, () => setMobileMenuOpen(false))}
          className="flex min-w-0 flex-1 items-center gap-2.5 focus-visible:rounded-lg sm:gap-3 lg:flex-initial"
        >
          <img
            src="/assets/L&A logo.webp"
            alt="L & A Original Gadgets Logo"
            className="h-9 w-9 shrink-0 rounded-full border border-surface-container-high object-cover shadow-sm sm:h-10 sm:w-10"
          />
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-display text-xs font-extrabold tracking-tight text-primary uppercase sm:text-base">
              L &amp; A Original Gadgets
            </span>
            <span className="truncate font-label text-[9px] font-semibold tracking-widest text-secondary uppercase sm:text-[10px]">
              Davao Direct Supplier
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-secondary lg:flex" aria-label="Main navigation">
          <Link
            to="/#home"
            onClick={(e) => handleHomeClick(e)}
            className={`transition-colors hover:text-primary ${location.pathname === '/' ? 'font-semibold text-primary' : ''
              }`}
          >
            Home
          </Link>
          <Link
            to="/catalog"
            className={`transition-colors hover:text-primary ${isCatalog ? 'font-semibold text-primary' : ''}`}
          >
            On-Hand Gadgets
          </Link>
          <Link to="/#why-direct" className="transition-colors hover:text-primary">
            Why Direct
          </Link>
          <Link to="/#installments" className="transition-colors hover:text-primary">
            Installments
          </Link>
          <Link to="/#branches" className="transition-colors hover:text-primary">
            5 Branches
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onSelectTheme(effectiveTheme === 'dark' ? 'light' : 'dark')}
            aria-label={effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-surface-container-high bg-surface-container-low text-on-surface transition-colors hover:border-outline-variant hover:text-primary sm:inline-flex"
          >
            {effectiveTheme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-gold" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <a
            href={buildPhoneHref(settings.primary_hotline)}
            className="hidden items-center gap-1.5 rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 text-xs font-semibold text-on-surface transition-colors hover:border-outline-variant hover:text-primary md:inline-flex tabular-nums"
          >
            <Phone className="h-3.5 w-3.5 text-primary-container" />
            <span>{settings.primary_hotline}</span>
          </a>
          <a
            href={settings.messenger_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-3.5 py-2 font-label text-xs font-bold text-on-primary shadow-sm transition-colors hover:bg-primary sm:px-4 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Inquire on Messenger</span>
            <span className="sm:hidden">Inquire</span>
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-surface-container-high text-on-surface hover:bg-surface-container-low lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-surface-container bg-surface-container-lowest px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium text-on-surface" aria-label="Mobile navigation">
            <Link
              to="/#home"
              onClick={(e) => handleHomeClick(e, () => setMobileMenuOpen(false))}
              className="rounded-lg px-3 py-2 hover:bg-surface-container-low"
            >
              Home
            </Link>
            <Link to="/catalog" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-surface-container-low">
              On-Hand Gadgets Catalog
            </Link>
            <Link to="/#why-direct" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-surface-container-low">
              Warranty &amp; Direct Advantage
            </Link>
            <Link to="/#installments" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-surface-container-low">
              COD, GGives &amp; Skyro Installments
            </Link>
            <Link to="/#branches" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-surface-container-low">
              5 Mindanao Branches
            </Link>
            <div
              role="group"
              aria-label="Theme"
              className="mt-1 grid grid-cols-2 gap-1.5 rounded-xl border border-surface-container-high bg-surface-container-low p-1"
            >
              <button
                type="button"
                onClick={() => onSelectTheme('light')}
                aria-pressed={effectiveTheme === 'light'}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 font-label text-xs font-bold transition-colors ${
                  effectiveTheme === 'light'
                    ? 'bg-surface-container-lowest text-primary shadow-xs'
                    : 'text-secondary hover:text-on-surface'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTheme('dark')}
                aria-pressed={effectiveTheme === 'dark'}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 font-label text-xs font-bold transition-colors ${
                  effectiveTheme === 'dark'
                    ? 'bg-surface-container-lowest text-amber-gold shadow-xs'
                    : 'text-secondary hover:text-on-surface'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Dark</span>
              </button>
            </div>
            <a
              href={buildPhoneHref(settings.primary_hotline)}
              className="mt-1 inline-flex items-center gap-2 rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 text-xs font-semibold tabular-nums"
            >
              <Phone className="h-4 w-4 text-primary-container" />
              <span>Call Hotline: {settings.primary_hotline}</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
