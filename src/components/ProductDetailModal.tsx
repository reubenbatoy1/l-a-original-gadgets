import { useEffect, useState } from 'react';
import { CheckCircle2, Gift, MapPin, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import type { Product, StoreSettings } from '../types/database';
import { buildMessengerInquiryUrl, buildPhoneHref, formatPhp } from '../data/fallbackData';
import { getSpecIcon } from '../utils/specUtils';

interface ProductDetailModalProps {
  product: Product | null;
  settings: StoreSettings;
  onClose: () => void;
}

export function ProductDetailModal({ product, settings, onClose }: ProductDetailModalProps) {
  const [view, setView] = useState<'front' | 'back'>('front');

  useEffect(() => {
    setView('front');
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeImage =
    view === 'back' && product.back_image_url ? product.back_image_url : product.front_image_url;
  const messengerHref = buildMessengerInquiryUrl(settings.messenger_url, product);
  const isSoldOut = product.stock_status === 'sold_out';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-surface-container-high bg-surface-container-lowest shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-surface-container bg-surface-container-lowest px-5 py-4">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-xs font-bold ${
                isSoldOut ? 'bg-obsidian text-white' : 'bg-emerald-trust text-white'
              }`}
            >
              {isSoldOut ? 'Sold Out' : 'On-Hand Ready'}
            </span>
            <span className="text-xs font-semibold text-secondary">{product.brand} • {product.condition}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-surface-container-high text-on-surface hover:bg-surface-container-low"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-2 md:p-6">
          <div>
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-surface-container-high bg-surface-container-low">
              {activeImage ? (
                <img src={activeImage} alt={`${product.title} ${view} view`} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-secondary">
                  No image uploaded
                </div>
              )}
            </div>

            {product.back_image_url && (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setView('front')}
                  className={`flex-1 rounded-lg border px-3 py-2 font-label text-xs font-bold transition-colors ${
                    view === 'front'
                      ? 'border-primary-container bg-primary-fixed/40 text-primary'
                      : 'border-surface-container-high bg-surface-container-low text-secondary'
                  }`}
                >
                  Front View
                </button>
                <button
                  type="button"
                  onClick={() => setView('back')}
                  className={`flex-1 rounded-lg border px-3 py-2 font-label text-xs font-bold transition-colors ${
                    view === 'back'
                      ? 'border-primary-container bg-primary-fixed/40 text-primary'
                      : 'border-surface-container-high bg-surface-container-low text-secondary'
                  }`}
                >
                  Back View
                </button>
              </div>
            )}

            <div className="mt-4 rounded-xl border border-surface-container-high bg-surface-container-low p-3.5 text-xs text-secondary">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-container" />
                <span>
                  Test units in person at our <strong className="text-on-surface">Bonifacio Main Branch</strong> or request transfer to Buhangin, Digos, Panabo, or Samal.
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <h2 id="product-modal-title" className="font-display text-2xl font-bold text-on-surface">
                {product.title}
              </h2>

              <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                <span className="font-display text-3xl font-black text-primary-container tabular-nums">
                  {formatPhp(product.price)}
                </span>
                {product.srp_price && product.srp_price > product.price && (
                  <span className="text-sm text-secondary line-through tabular-nums">
                    SRP {formatPhp(product.srp_price)}
                  </span>
                )}
              </div>
              {product.monthly_installment_text && (
                <p className="mt-1 font-label text-xs font-semibold text-amber-gold">
                  {product.monthly_installment_text}
                </p>
              )}

              {product.description && (
                <p className="mt-3 text-sm leading-relaxed text-secondary">{product.description}</p>
              )}

              {product.specs.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-display text-sm font-bold text-on-surface">Quick Specifications</h3>
                  <dl className="mt-2 grid grid-cols-1 gap-1.5">
                    {product.specs.map((spec) => {
                      const Icon = getSpecIcon(spec);
                      return (
                        <div
                          key={`${spec.label}-${spec.value}`}
                          className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low px-3 py-2 text-xs"
                        >
                          <dt className="flex items-center gap-1.5 font-medium text-secondary">
                            <Icon className="h-3.5 w-3.5 shrink-0 text-primary-container" />
                            <span>{spec.label}</span>
                          </dt>
                          <dd className="text-right font-semibold text-on-surface">{spec.value}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              )}

              {product.inclusions.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-soft/50 p-3">
                  <div className="flex items-center gap-1.5 font-label text-xs font-bold text-amber-950">
                    <Gift className="h-4 w-4 text-amber-gold" />
                    <span>Included Freebies &amp; Perks</span>
                  </div>
                  <ul className="mt-1.5 grid grid-cols-1 gap-1 text-xs text-amber-950 sm:grid-cols-2">
                    {product.inclusions.map((inc) => (
                      <li key={inc} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-trust" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.payment_options.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {product.payment_options.map((pay) => (
                    <span
                      key={pay}
                      className="rounded-full border border-surface-container-high bg-surface-container-low px-2.5 py-1 font-label text-[11px] font-semibold text-on-surface"
                    >
                      {pay}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 space-y-2.5 border-t border-surface-container pt-4">
              <div className="flex flex-col gap-2 sm:flex-row">
                <a
                  href={messengerHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-3 font-label text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{isSoldOut ? 'Reserve / Ask Next Batch' : 'Inquire via Messenger'}</span>
                </a>
                <a
                  href={buildPhoneHref(settings.primary_hotline)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-surface-container-high bg-surface-container-low px-4 py-3 font-label text-sm font-bold text-on-surface transition-colors hover:bg-surface-container tabular-nums"
                >
                  <Phone className="h-4 w-4 text-primary-container" />
                  <span>{settings.primary_hotline}</span>
                </a>
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-secondary">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-trust" />
                <span>{settings.warranty_summary}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
