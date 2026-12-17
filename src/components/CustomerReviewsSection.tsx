import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, MessageSquareQuote, X, ZoomIn } from 'lucide-react';
import type { CustomerReview, StoreSettings } from '../types/database';

interface CustomerReviewsSectionProps {
  reviews: CustomerReview[];
  settings: StoreSettings;
}

const DRIFT_PX_PER_SECOND = 22; // Noticeably slower than the brand strip so screenshots are easy to read

export function CustomerReviewsSection({ reviews, settings }: CustomerReviewsSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedReview, setSelectedReview] = useState<CustomerReview | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [manualPauseUntil, setManualPauseUntil] = useState(0);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const singleSetWidthRef = useRef(0);
  const touchStartXRef = useRef(0);
  const touchStartOffsetRef = useRef(0);
  const didSwipeRef = useRef(false);

  const canLoop = reviews.length >= 2;
  const renderedReviews = canLoop ? [...reviews, ...reviews] : reviews;

  const applyTransform = useCallback((nextOffset: number) => {
    const track = trackRef.current;
    if (!track) return;
    const width = singleSetWidthRef.current;
    let normalized = nextOffset;
    if (canLoop && width > 0) {
      normalized = ((nextOffset % width) + width) % width;
    } else if (!canLoop) {
      normalized = 0;
    }
    offsetRef.current = normalized;
    track.style.transform = `translate3d(${-normalized}px, 0, 0)`;
  }, [canLoop]);

  // Measure one full set width for seamless modulo wrapping
  useEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      if (canLoop) {
        singleSetWidthRef.current = track.scrollWidth / 2;
      } else {
        singleSetWidthRef.current = track.scrollWidth;
      }
      applyTransform(offsetRef.current);
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [reviews.length, canLoop, applyTransform]);

  // Continuous slow right-to-left GPU auto-drift
  useEffect(() => {
    if (!canLoop || shouldReduceMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const isPaused =
        isHovered ||
        isTouching ||
        selectedReview !== null ||
        now < manualPauseUntil;

      if (!isPaused && singleSetWidthRef.current > 0) {
        applyTransform(offsetRef.current + DRIFT_PX_PER_SECOND * dt);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [canLoop, shouldReduceMotion, isHovered, isTouching, selectedReview, manualPauseUntil, applyTransform]);

  // Close lightbox on Escape
  useEffect(() => {
    if (!selectedReview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedReview(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedReview]);

  const stepCarousel = (direction: 'prev' | 'next') => {
    if (!canLoop) return;
    setManualPauseUntil(performance.now() + 4500);
    const stepSize = window.innerWidth < 640 ? 276 : 316;
    const delta = direction === 'next' ? stepSize : -stepSize;
    applyTransform(offsetRef.current + delta);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!canLoop) return;
    setIsTouching(true);
    didSwipeRef.current = false;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartOffsetRef.current = offsetRef.current;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!canLoop) return;
    const deltaX = touchStartXRef.current - e.touches[0].clientX;
    if (Math.abs(deltaX) > 8) {
      didSwipeRef.current = true;
    }
    applyTransform(touchStartOffsetRef.current + deltaX);
  };

  const handleTouchEnd = () => {
    if (!canLoop) return;
    setIsTouching(false);
    setManualPauseUntil(performance.now() + 3000);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="reviews"
        aria-labelledby="reviews-heading"
        className="border-t border-surface-container bg-surface-container-lowest py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          {/* Header Row */}
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-label text-[11px] font-bold tracking-[0.2em] text-primary-container uppercase">
                VERIFIED BUYER FEEDBACK
              </p>
              <h2
                id="reviews-heading"
                className="mt-2 font-display text-2xl font-extrabold tracking-tight text-obsidian sm:text-3xl lg:text-4xl"
              >
                Trusted by Gadget Buyers Across Mindanao
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                Real screenshots from satisfied customers who bought laptops, desktops, and gadgets from our Davao showroom and nationwide COD.
              </p>
            </div>

            <a
              href={settings.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary-container px-5 py-2.5 font-label text-xs font-bold text-on-primary shadow-sm transition-colors hover:bg-primary lg:self-auto"
            >
              <span>See More Reviews on Facebook</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Empty State vs Carousel */}
          {reviews.length === 0 ? (
            <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-surface-container-high bg-surface-container-low/50 px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-fixed/50 text-primary-container">
                <MessageSquareQuote className="h-6 w-6" />
              </div>
              <p className="mt-4 max-w-md text-sm font-medium text-secondary">
                Real customer feedback coming soon — visit our Facebook page to see verified buyer reviews.
              </p>
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary-container px-5 py-2.5 font-label text-xs font-bold text-on-primary shadow-xs transition-colors hover:bg-primary"
              >
                <span>See More Reviews on Facebook</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <div
              className="relative mt-10"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              {/* Floating Prev / Next Controls */}
              {canLoop && (
                <>
                  <button
                    type="button"
                    onClick={() => stepCarousel('prev')}
                    aria-label="Previous customer review"
                    className="absolute top-1/2 -left-2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-surface-container-high bg-surface-container-lowest/95 text-obsidian shadow-md transition-colors hover:border-primary-container hover:text-primary-container sm:-left-4 sm:h-10 sm:w-10"
                  >
                    <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepCarousel('next')}
                    aria-label="Next customer review"
                    className="absolute top-1/2 -right-2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-surface-container-high bg-surface-container-lowest/95 text-obsidian shadow-md transition-colors hover:border-primary-container hover:text-primary-container sm:-right-4 sm:h-10 sm:w-10"
                  >
                    <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                </>
              )}

              {/* Viewport */}
              <div
                className="overflow-hidden py-1"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <div
                  ref={trackRef}
                  className={`flex gap-4 will-change-transform ${
                    !canLoop ? 'justify-center' : ''
                  }`}
                >
                  {renderedReviews.map((review, index) => (
                    <button
                      key={`${review.id}-${index}`}
                      type="button"
                      onClick={() => {
                        if (didSwipeRef.current) return;
                        setSelectedReview(review);
                      }}
                      className="group flex w-[260px] shrink-0 cursor-pointer flex-col rounded-2xl border border-surface-container-high bg-surface-container-lowest p-3 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-container/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary-container sm:w-[300px]"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-surface-container bg-surface-container-low">
                        <img
                          src={review.image_url}
                          alt={review.tag ? `${review.tag} customer review` : 'Verified customer review'}
                          loading="lazy"
                          draggable={false}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
                        <span className="inline-flex max-w-[165px] truncate rounded-full bg-primary-fixed/45 px-2.5 py-0.5 font-label text-[11px] font-semibold text-primary-container">
                          {review.tag || 'Verified Buyer'}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-secondary">
                          <ZoomIn className="h-3 w-3" />
                          <span>Tap to zoom</span>
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Lightbox Modal */}
        <AnimatePresence>
          {selectedReview && (
            <motion.div
              key="review-lightbox-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setSelectedReview(null)}
              role="dialog"
              aria-modal="true"
              aria-label="Customer review screenshot preview"
              className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/75 p-4 backdrop-blur-xs"
            >
              <motion.div
                key={selectedReview.id}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl overflow-hidden rounded-2xl border border-surface-container-high bg-surface-container-lowest shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-surface-container px-4 py-3 sm:px-5">
                  <span className="inline-flex rounded-full bg-primary-fixed/45 px-3 py-1 font-label text-xs font-bold text-primary-container">
                    {selectedReview.tag || 'Verified Buyer'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedReview(null)}
                    aria-label="Close review preview"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-surface-container-high text-obsidian transition-colors hover:bg-surface-container-low"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="bg-surface-container-low p-3 sm:p-5">
                  <img
                    src={selectedReview.image_url}
                    alt={selectedReview.tag ? `${selectedReview.tag} customer review` : 'Verified customer review'}
                    className="max-h-[75vh] w-full rounded-lg object-contain"
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
