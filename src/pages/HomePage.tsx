import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Backpack,
  BadgeCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Gift,
  Laptop,
  MapPin,
  MessageCircle,
  Mouse,
  Navigation,
  Phone,
  ShieldCheck,
  Sparkles,
  Square,
  Store,
  Truck,
  Wallet,
  Wrench,
} from 'lucide-react';
import type { Branch, CustomerReview, Product, StoreSettings } from '../types/database';
import { buildPhoneHref } from '../data/fallbackData';
import { BrandStrip } from '../components/BrandStrip';
import { AwardsRecognitionSection } from '../components/AwardsRecognitionSection';
import { CustomerReviewsSection } from '../components/CustomerReviewsSection';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';

interface HomePageProps {
  settings: StoreSettings;
  branches: Branch[];
  featuredProducts: Product[];
  reviews: CustomerReview[];
  totalActiveProducts: number;
}

export function HomePage({
  settings,
  branches,
  featuredProducts,
  reviews,
  totalActiveProducts: _totalActiveProducts,
}: HomePageProps) {
  const [selectedBranchSlug, setSelectedBranchSlug] = useState<string>(
    branches[0]?.slug ?? 'bonifacio-davao-city'
  );
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [location.hash]);

  const activeBranch =
    branches.find((b) => b.slug === selectedBranchSlug) ?? branches[0] ?? null;

  return (
    <main id="home" className="scroll-mt-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-surface-container-lowest">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-surface-container-low)_0%,transparent_70%)]"
        />
        <div className="relative mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 md:py-16 lg:px-10 lg:py-20">
          <div className="mx-auto mb-6 flex justify-center">
            <img
              src="/assets/L&A logo.webp"
              alt="L & A Original Gadgets Emblem"
              className="h-24 w-24 rounded-full border-2 border-surface-container-high bg-surface-container-lowest object-cover shadow-[0_12px_28px_-6px_rgba(17,24,39,0.16)] sm:h-28 sm:w-28"
            />
          </div>

          <h1 className="mx-auto max-w-3xl font-display text-3xl leading-[1.12] font-extrabold tracking-tight text-obsidian sm:text-5xl lg:text-[52px]">
            Authentic Laptops &amp; Gadgets at{' '}
            <span className="block text-primary">Davao Wholesale Prices</span>
          </h1>

          <div className="mt-4 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-fixed/65 px-3.5 py-1 font-label text-[11px] font-bold tracking-widest text-on-primary-fixed-variant uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-container" aria-hidden="true" />
              <span>{settings.tagline}</span>
            </span>
          </div>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-secondary sm:text-base">
            Mindanao&apos;s trusted direct supplier for authentic brand-new and open-box laptops, workstations, and gadgets at wholesale prices.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/catalog"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-label text-sm font-bold text-on-primary shadow-[0_8px_20px_-4px_rgba(122,0,15,0.35)] transition-colors hover:bg-primary-container sm:w-auto"
            >
              <Laptop className="h-4 w-4" />
              <span>Browse On-Hand Catalog</span>
            </Link>
            <a
              href={settings.messenger_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-surface-container-high bg-surface-container-lowest px-6 py-3.5 font-label text-sm font-bold text-primary shadow-xs transition-colors hover:border-outline-variant hover:bg-surface-container-low sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Inquire via Messenger</span>
            </a>
          </div>

          <div className="mx-auto mt-10 flex max-w-2xl flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-surface-container pt-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-on-surface">
              <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />
              <span>100% Authentic Units</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-on-surface">
              <Store className="h-4 w-4 shrink-0 text-primary" />
              <span>Same-Day Davao Pickup</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-on-surface">
              <CreditCard className="h-4 w-4 shrink-0 text-primary" />
              <span>GGives, Skyro &amp; Salmon Installments</span>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Logos Strip Below Hero */}
      <BrandStrip />

      {/* Direct Advantage + Warranty & Aftersales */}
      <section id="why-direct" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-obsidian sm:text-3xl lg:text-4xl">
            Why Hundreds Choose L &amp; A Gadgets
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-secondary sm:text-base">
            Enterprise-grade reliability without retail mall markup, backed by our in-house Davao service center and transparent testing.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col rounded-2xl border border-surface-container-high/70 bg-surface-container-lowest p-7 shadow-[0_2px_8px_-2px_rgba(17,24,39,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_20px_-4px_rgba(17,24,39,0.08)]">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-fixed/50 text-primary">
              <Wallet className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-on-surface">Direct Wholesale Rates</h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              No middleman fees or mall markups save significantly on business laptops, PC sets, and monitors.
            </p>
          </div>

          <div className="flex flex-col rounded-2xl border border-surface-container-high/70 bg-surface-container-lowest p-7 shadow-[0_2px_8px_-2px_rgba(17,24,39,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_20px_-4px_rgba(17,24,39,0.08)]">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-container/70 text-secondary">
              <Wrench className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-on-surface">All-Branch Service Centers</h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              Every branch has its own dedicated service center for walk-in maintenance, repairs, and upgrades visit any of our branches when you buy from us.
            </p>
          </div>

          <div className="flex flex-col rounded-2xl border border-surface-container-high/70 bg-surface-container-lowest p-7 shadow-[0_2px_8px_-2px_rgba(17,24,39,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_20px_-4px_rgba(17,24,39,0.08)]">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-fixed/50 text-primary">
              <CreditCard className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-on-surface">Instant GGives &amp; Skyro</h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              Flexible 3 to 12-month installment options with 1 valid ID no credit card required for showroom applicants.
            </p>
          </div>

          <div className="flex flex-col rounded-2xl border border-surface-container-high/70 bg-surface-container-lowest p-7 shadow-[0_2px_8px_-2px_rgba(17,24,39,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_20px_-4px_rgba(17,24,39,0.08)]">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-soft text-amber-gold">
              <Gift className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-on-surface">Complete Freebie Bundle</h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              Laptop purchases include a water-resistant bag, optical mouse, mousepad, and ready-to-use Windows + Office setup.
            </p>
          </div>
        </div>

        {/* Warranty & Aftersales Assurance Strip */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-soft text-emerald-trust">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-on-surface">
                Warranty &amp; Aftersales Commitment
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-secondary sm:text-sm">
                {settings.warranty_summary}
              </p>
            </div>
          </div>
          <a
            href={settings.messenger_url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-lg border border-surface-container-high bg-surface-container-low px-4 py-2.5 font-label text-xs font-bold text-on-surface transition-colors hover:border-outline-variant hover:text-primary"
          >
            Ask Service Desk
          </a>
        </div>
      </section>

      {/* Featured On-Hand Catalog */}
      <section className="border-y border-surface-container bg-surface-container-low/60 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-obsidian sm:text-3xl">
                On-Hand Ready for Pickup &amp; Delivery
              </h2>
              <p className="mt-1.5 text-sm text-secondary">
                Available today at our Bonifacio Main Branch or shipped across Mindanao.
              </p>
            </div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 font-label text-xs font-bold text-primary transition-colors hover:text-primary-container sm:text-sm"
            >
              <span>View Full Product Catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                settings={settings}
                variant="featured"
                onInspect={setInspectedProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Complete Essentials Pack */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-obsidian sm:text-3xl">
            Complete Essentials Pack Included
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-secondary">
            Zero hidden costs on laptop orders. Receive everything needed for work or school right out of the box.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {[
            { icon: Backpack, title: 'Water-Resistant Backpack', sub: 'Padded laptop compartment' },
            { icon: Mouse, title: 'Ergonomic Optical Mouse', sub: 'Reliable, precise tracking' },
            { icon: Square, title: 'Stitched Gaming Mousepad', sub: 'Smooth micro-weave surface' },
            { icon: CheckCircle2, title: 'Windows + Office Active', sub: 'Word, Excel, PowerPoint ready' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col items-center rounded-2xl border border-surface-container-high bg-surface-container-lowest p-5 text-center shadow-xs"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-low text-primary-container">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-sm font-bold text-on-surface">{item.title}</h3>
                <p className="mt-1 text-xs text-secondary">{item.sub}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Awards & Recognition */}
      <AwardsRecognitionSection />

      {/* Customer Reviews & Testimonials */}
      <CustomerReviewsSection reviews={reviews} settings={settings} />

      {/* Payment & Installments + 5 Mindanao Branches */}
      <section id="installments" className="border-y border-surface-container bg-surface-container-low/50 py-14 lg:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10">
          {/* Left: Installments & COD */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-obsidian sm:text-3xl">
              Easy Installments &amp; Cash On Delivery
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-secondary sm:text-base">
              Test ports, display, and battery health before paying. Flexible options for walk-in showroom visitors and Mindanao deliveries.
            </p>

            <div className="mt-7 space-y-4">
              <div className="flex items-start gap-4 rounded-2xl border border-surface-container-high/80 bg-surface-container-lowest p-5 shadow-[0_2px_8px_-2px_rgba(17,24,39,0.05)]">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-fixed/50 text-primary">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-on-surface">
                    Cash On Delivery in Davao &amp; Near Areas
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-secondary sm:text-sm">
                    Pay the courier only upon doorstep delivery. Inspect your unit parcel before signing across Davao City and nearby hubs.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-surface-container-high/80 bg-surface-container-lowest p-5 shadow-[0_2px_8px_-2px_rgba(17,24,39,0.05)]">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container-low text-secondary">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-on-surface">
                    GGives, Skyro &amp; Salmon Financing
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-secondary sm:text-sm">
                    Pay in 3, 6, 9, or 12 monthly installments. Apply fast with 1 valid government ID—no credit card needed.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-surface-container-high/80 bg-surface-container-lowest p-5 shadow-[0_2px_8px_-2px_rgba(17,24,39,0.05)]">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container-low text-secondary">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-on-surface">
                    Cards, GCash, Maya &amp; QR Ph
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-secondary sm:text-sm">
                    Accepting Visa, Mastercard, JCB, BancNet, GCash, Maya, and QR Ph for seamless cashless checkout in-store.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: 5 Mindanao Branches Hub */}
          <div
            id="branches"
            className="rounded-2xl border border-surface-container-high/80 bg-surface-container-lowest p-6 shadow-[0_4px_16px_-4px_rgba(17,24,39,0.07)] sm:p-7 lg:col-span-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-label text-xs font-bold tracking-wider text-primary uppercase">
                <Store className="h-4 w-4" />
                <span>5 Mindanao Branches</span>
              </span>
              <span className="rounded-full bg-primary-fixed/65 px-3 py-1 font-label text-[11px] font-bold text-on-primary-fixed">
                Hands-On Testing Hubs
              </span>
            </div>

            <h3 className="mt-3 font-display text-xl font-bold text-obsidian sm:text-2xl">
              Visit Us to Test Units In Person
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-secondary sm:text-sm">
              Experience displays, keyboards, and battery health hands-on at any of our 5 direct supplier hubs.
            </p>

            {/* Branch Tab Switcher */}
            <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Mindanao branch locations">
              {branches.map((branch) => {
                const selected = activeBranch?.slug === branch.slug;
                return (
                  <button
                    key={branch.slug}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSelectedBranchSlug(branch.slug)}
                    className={`rounded-full px-3.5 py-1.5 font-label text-xs font-bold transition-colors ${
                      selected
                        ? 'bg-primary text-on-primary shadow-xs'
                        : 'bg-surface-container-low text-secondary hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    {branch.city}
                    {branch.is_main ? ' (Main)' : ''}
                  </button>
                );
              })}
            </div>

            {activeBranch && (
              <div className="mt-6 border-t border-surface-container pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />
                    <h4 className="font-display text-base font-bold text-obsidian">
                      {activeBranch.name}
                    </h4>
                  </div>
                  <span className="rounded-md bg-surface-container-low px-2.5 py-1 font-label text-[10px] font-bold tracking-wider text-secondary uppercase">
                    {activeBranch.is_main ? 'Full Inventory' : activeBranch.badge_label || 'Active Hub'}
                  </span>
                </div>

                <dl className="mt-4 space-y-3.5 text-xs sm:text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <dt className="font-semibold text-on-surface">Store Address</dt>
                      <dd className="mt-0.5 text-secondary">{activeBranch.address}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <dt className="font-semibold text-on-surface">Showroom Hours</dt>
                      <dd className="mt-0.5 text-secondary">{activeBranch.hours}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <dt className="font-semibold text-on-surface">Direct Hotline</dt>
                      <dd className="mt-0.5 tabular-nums">
                        <a
                          href={buildPhoneHref(activeBranch.phone)}
                          className="font-semibold text-secondary hover:text-primary"
                        >
                          {activeBranch.phone}
                        </a>
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-surface-container pt-5">
                  {activeBranch.maps_url && (
                    <a
                      href={activeBranch.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 font-label text-xs font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>Open in Google Maps</span>
                    </a>
                  )}
                  <a
                    href={activeBranch.messenger_url || settings.messenger_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-surface-container-low px-4 py-2.5 font-label text-xs font-bold text-on-surface transition-colors hover:bg-surface-container"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-primary" />
                    <span>Message {activeBranch.city} Desk</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bulk / Corporate CTA */}
      <section className="bg-primary py-10 text-white sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-10">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
              Looking for a specific model or wholesale bulk quote?
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-primary-fixed/90 sm:text-sm">
              We import weekly batches of laptops, monitors, and desktops straight to Davao.
            </p>
          </div>
          <a
            href={settings.messenger_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-surface-container-lowest px-6 py-3 font-label text-xs font-bold text-primary shadow-sm transition-colors hover:bg-primary-fixed/90 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Inquire Availability</span>
          </a>
        </div>
      </section>

      <ProductDetailModal
        product={inspectedProduct}
        settings={settings}
        onClose={() => setInspectedProduct(null)}
      />
    </main>
  );
}
