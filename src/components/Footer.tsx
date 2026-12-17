import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import type { Branch, StoreSettings } from '../types/database';
import { buildPhoneHref } from '../data/fallbackData';

interface FooterProps {
  settings: StoreSettings;
  branches: Branch[];
}

export function Footer({ settings, branches }: FooterProps) {
  const mainBranch = branches.find((b) => b.is_main) ?? branches[0];

  return (
    <footer className="border-t border-surface-container bg-surface-container-lowest pb-20 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <img
                src="assets/L&A logo.webp"
                alt="L & A Original Gadgets"
                className="h-10 w-10 rounded-full border border-surface-container-high object-cover"
              />
              <div className="flex flex-col">
                <span className="font-display text-base font-bold text-primary uppercase tracking-tight">
                  L &amp; A Gadgets
                </span>
                <span className="font-label text-[10px] font-semibold tracking-widest text-secondary uppercase">
                  Davao Direct Supplier
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-secondary">
              Mindanao&apos;s trusted direct supplier offering wholesale-level rates for students, remote professionals, and businesses.
            </p>
            <p className="font-label text-xs font-semibold italic text-on-surface">
              &ldquo;{settings.tagline}&rdquo;
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-on-surface">Catalog</h4>
            <ul className="mt-3 space-y-2 text-xs text-secondary">
              <li>
                <Link to="/catalog?category=laptops" className="hover:text-primary">
                  Business Laptops &amp; Ultrabooks
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=pc-sets" className="hover:text-primary">
                  Desktop PC Sets
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=smart-tvs" className="hover:text-primary">
                  4K Smart TVs &amp; Monitors
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=printers" className="hover:text-primary">
                  EcoTank Printers &amp; Inks
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-on-surface">Customer Care</h4>
            <ul className="mt-3 space-y-2 text-xs text-secondary">
              <li>
                <a href="/#installments" className="hover:text-primary">
                  GGives, Skyro &amp; Card Financing
                </a>
              </li>
              <li>
                <a href="/#why-direct" className="hover:text-primary">
                  Warranty &amp; Aftersales Service
                </a>
              </li>
              <li>
                <a href="/#installments" className="hover:text-primary">
                  Cash On Delivery Info
                </a>
              </li>
              <li>
                <a href="/#branches" className="hover:text-primary">
                  5 Mindanao Branches
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-on-surface">Main Showroom &amp; Contact</h4>
            <div className="mt-3 space-y-2.5 text-xs text-secondary">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-container" />
                <span>{mainBranch?.address ?? 'Bonifacio St, Poblacion District, Davao City, Davao Del Sur'}</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="h-3.5 w-3.5 shrink-0 text-primary-container" />
                <a href={buildPhoneHref(settings.primary_hotline)} className="font-semibold text-on-surface hover:text-primary">
                  {settings.primary_hotline}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MessageCircle className="h-3.5 w-3.5 shrink-0 text-emerald-trust" />
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-on-surface hover:text-primary"
                >
                  Official Facebook Page
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-surface-container pt-6 text-xs text-secondary sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} L &amp; A Original Gadgets Davao Direct Supplier. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="/#branches" className="hover:text-primary">
              Showroom Locations
            </a>
            <Link to="/admin/login" className="inline-flex items-center gap-1 hover:text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Staff Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
