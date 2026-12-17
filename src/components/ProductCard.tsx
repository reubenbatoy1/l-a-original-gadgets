import { CheckCircle2, Eye, Gift, MessageCircle, XCircle } from 'lucide-react';
import type { Product, StoreSettings } from '../types/database';
import { buildMessengerInquiryUrl, formatPhp } from '../data/fallbackData';
import { getSpecIcon } from '../utils/specUtils';

interface ProductCardProps {
  product: Product;
  settings: StoreSettings;
  layout?: 'grid' | 'list';
  variant?: 'catalog' | 'featured';
  onInspect: (product: Product) => void;
}

export function ProductCard({
  product,
  settings,
  layout = 'grid',
  variant = 'catalog',
  onInspect,
}: ProductCardProps) {
  const isSoldOut = product.stock_status === 'sold_out';
  const messengerHref = buildMessengerInquiryUrl(settings.messenger_url, product);
  const topSpecs = product.specs.slice(0, 3);
  const isList = layout === 'list';

  if (variant === 'featured') {
    const cornerLabel = isSoldOut ? 'Sold Out' : product.badge || product.condition;

    return (
      <article className="group flex h-full flex-col rounded-2xl border border-surface-container-high/80 bg-surface-container-lowest p-4 shadow-[0_2px_8px_-2px_rgba(17,24,39,0.05)] transition-all duration-200 hover:border-outline-variant hover:shadow-[0_10px_24px_-4px_rgba(17,24,39,0.09)]">
        <button
          type="button"
          onClick={() => onInspect(product)}
          aria-label={`Inspect ${product.title}`}
          className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface-container-low text-left"
        >
          {product.front_image_url ? (
            <img
              src={product.front_image_url}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-medium text-secondary">
              Photo coming soon
            </div>
          )}

          {cornerLabel && (
            <span
              className={`absolute top-2.5 right-2.5 rounded-md px-2.5 py-1 font-label text-[11px] font-bold shadow-xs ${
                isSoldOut
                  ? 'bg-obsidian/90 text-white'
                  : 'bg-surface-container-lowest/95 text-on-surface'
              }`}
            >
              {cornerLabel}
            </span>
          )}
        </button>

        <div className="mt-4 flex flex-1 flex-col justify-between">
          <div>
            <h3 className="font-display text-base leading-snug font-bold text-obsidian">
              <button
                type="button"
                onClick={() => onInspect(product)}
                className="text-left transition-colors hover:text-primary"
              >
                {product.title}
              </button>
            </h3>
            <p className="mt-0.5 text-xs font-medium text-secondary">
              {product.brand} • {product.condition}
            </p>

            {topSpecs.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {topSpecs.map((spec) => {
                  const Icon = getSpecIcon(spec);
                  return (
                    <li
                      key={`${spec.label}-${spec.value}`}
                      className="flex items-start gap-2 text-xs text-secondary"
                    >
                      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/80" />
                      <span className="leading-snug font-medium text-on-surface/85">{spec.value}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="mt-4 border-t border-surface-container/80 pt-3.5">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-extrabold tracking-tight text-primary tabular-nums">
                {formatPhp(product.price)}
              </span>
              {product.srp_price && product.srp_price > product.price && (
                <span className="text-xs text-secondary line-through tabular-nums">
                  {formatPhp(product.srp_price)}
                </span>
              )}
            </div>

            <a
              href={messengerHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-label text-xs font-bold transition-colors ${
                isSoldOut
                  ? 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                  : 'bg-primary text-on-primary hover:bg-primary-container'
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{isSoldOut ? 'Ask Next Batch' : 'Inquire via Messenger'}</span>
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group flex h-full overflow-hidden rounded-2xl border border-surface-container-high bg-surface-container-lowest shadow-[0_2px_6px_-1px_rgba(17,24,39,0.06)] transition-all duration-200 hover:border-outline-variant hover:shadow-[0_8px_20px_-3px_rgba(160,21,30,0.10)] ${
        isList ? 'flex-col sm:flex-row' : 'flex-col'
      }`}
    >
      <div
        className={`relative overflow-hidden bg-surface-container-low ${
          isList ? 'aspect-[4/3] sm:w-64 sm:shrink-0' : 'aspect-[4/3] w-full'
        }`}
      >
        {product.front_image_url ? (
          <img
            src={product.front_image_url}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-secondary">
            Photo coming soon
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-label text-[11px] font-bold shadow-xs ${
              isSoldOut
                ? 'bg-obsidian/85 text-white'
                : 'bg-emerald-trust text-white'
            }`}
          >
            {isSoldOut ? <XCircle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
            <span>{isSoldOut ? 'Sold Out' : 'On-Hand'}</span>
          </span>
          {product.badge && (
            <span className="rounded-full bg-surface-container-lowest/95 px-2.5 py-1 font-label text-[11px] font-bold text-on-surface shadow-xs">
              {product.badge}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onInspect(product)}
          className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-obsidian/80 px-2.5 py-1.5 font-label text-[11px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-obsidian"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{product.back_image_url ? 'Front & Back' : 'Quick Specs'}</span>
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-secondary">
            <span className="uppercase tracking-wide">{product.brand}</span>
            <span className="rounded-md bg-surface-container-low px-2 py-0.5 text-on-surface">
              {product.condition}
            </span>
          </div>

          <h3 className="mt-1.5 font-display text-lg leading-snug font-bold text-on-surface">
            <button
              type="button"
              onClick={() => onInspect(product)}
              className="text-left transition-colors hover:text-primary-container"
            >
              {product.title}
            </button>
          </h3>

          {product.specs.length > 0 && (
            <ul className="mt-3 grid grid-cols-2 gap-1.5">
              {product.specs.slice(0, 4).map((spec) => {
                const Icon = getSpecIcon(spec);
                return (
                  <li
                    key={`${spec.label}-${spec.value}`}
                    className="flex items-start gap-1.5 rounded-lg bg-surface-container-low/80 px-2 py-1.5 text-[11px] text-on-surface"
                  >
                    <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-container" />
                    <span className="leading-snug font-medium break-words">{spec.value}</span>
                  </li>
                );
              })}
            </ul>
          )}

          {product.inclusions.length > 0 && (
            <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-soft/50 px-2.5 py-1.5 text-[11px] font-medium text-amber-950">
              <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-gold" />
              <span className="line-clamp-2">Includes: {product.inclusions.join(', ')}</span>
            </div>
          )}
        </div>

        <div className="mt-4 border-t border-surface-container pt-3.5">
          <div>
            <span className="block font-label text-[11px] font-semibold text-secondary">
              Direct Supplier Price
            </span>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-display text-2xl font-black tracking-tight text-primary-container tabular-nums">
                {formatPhp(product.price)}
              </span>
              {product.srp_price && product.srp_price > product.price && (
                <span className="text-xs text-secondary line-through tabular-nums">
                  {formatPhp(product.srp_price)}
                </span>
              )}
            </div>
            <div className="mt-2 flex min-h-[26px] items-center">
              {product.monthly_installment_text && (
                <span className="inline-flex rounded-md bg-surface-container-low px-2 py-1 font-label text-[11px] font-semibold text-on-surface">
                  {product.monthly_installment_text}
                </span>
              )}
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <a
              href={messengerHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 font-label text-xs font-bold transition-colors ${
                isSoldOut
                  ? 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                  : 'bg-primary-container text-on-primary hover:bg-primary'
              }`}
            >
              <MessageCircle className="h-4 w-4" />
              <span>{isSoldOut ? 'Ask Next Batch' : 'Inquire on Messenger'}</span>
            </a>
            <button
              type="button"
              onClick={() => onInspect(product)}
              className="rounded-lg border border-surface-container-high bg-surface-container-lowest px-3 py-2.5 font-label text-xs font-bold text-on-surface transition-colors hover:bg-surface-container-low"
            >
              Specs
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
