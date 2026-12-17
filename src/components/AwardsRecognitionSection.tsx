import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { Award, Sparkles, X } from 'lucide-react';

interface AwardItem {
  id: string;
  year: string;
  title: string;
  recipient: string;
  citation: string;
  footnote: string;
  imageUrl: string;
  imageAlt: string;
  hasCornerStar?: boolean;
}

const AWARDS: AwardItem[] = [
  {
    id: 'golden-icon-2025',
    year: '2025',
    title: "ASIA'S GOLDEN ICON AWARDS 2025",
    recipient: 'L&A GADGETS',
    citation: '“ASIA\'S CHAMPION OF EXCELLENCE IN TRUSTED TECH DISTRIBUTION”',
    footnote: 'Producer: Golden Icons | Powered by: Chunnel & Channel | Davao Direct Supplier',
    imageUrl: '/assets/brands/asias-golden-icon-awards-2025-la-gadgets.webp',
    imageAlt: "Asia's Golden Icon Awards 2025 — L&A Gadgets",
    hasCornerStar: true,
  },
  {
    id: 'pinnacle-2023',
    year: '2023',
    title: "ASIA'S PINNACLE AWARDS 2023",
    recipient: 'LOWELL URIAN DALIGDIGAN',
    citation: '“Asia\'s Most Outstanding and Reputable Technology Devices Distributor”',
    footnote: 'October 13, 2023 | Grand Ballroom, Okada, Manila',
    imageUrl: '/assets/brands/asias-pinnacle-awards-2023-lowell-daligdigan.webp',
    imageAlt: "Asia's Pinnacle Awards 2023 — Lowell Urian Daligdigan",
  },
];

export function AwardsRecognitionSection() {
  const [selectedAward, setSelectedAward] = useState<AwardItem | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!selectedAward) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAward(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedAward]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="awards"
        aria-labelledby="awards-heading"
        className="scroll-mt-20 relative overflow-hidden bg-gradient-to-b from-[#0b1322] via-[#0f1b2e] to-[#0a111f] py-16 text-white sm:py-20"
      >
        {/* Lightweight decorative gold hairline accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-35"
        >
          <div className="absolute -top-24 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.18)_0%,rgba(15,27,46,0)_70%)]" />
          <div className="absolute top-0 right-16 h-full w-px rotate-[24deg] bg-gradient-to-b from-amber-300/35 via-amber-gold/10 to-transparent" />
          <div className="absolute bottom-0 left-16 h-full w-px -rotate-[24deg] bg-gradient-to-t from-amber-300/30 via-amber-gold/10 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          {/* Header */}
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-label text-[11px] font-bold tracking-[0.26em] text-amber-200/85 uppercase">
              HONOR &amp; EXCELLENCE
            </p>
            <h2
              id="awards-heading"
              className="mt-2.5 bg-gradient-to-r from-[#f8e3a3] via-[#f0c76e] to-[#f8e3a3] bg-clip-text font-display text-2xl font-bold tracking-tight text-transparent sm:text-3xl lg:text-4xl"
            >
              Asia’s Champion of Excellence — Certified &amp; Recognized
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Honoring original, trusted tech distribution directly to Mindanao from our Bonifacio Main Branch.
            </p>
          </div>

          {/* 2-Column Award Cards */}
          <div className="relative mt-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -inset-y-8 bg-[radial-gradient(ellipse_at_center,_rgba(217,119,6,0.12)_0%,_transparent_65%)]"
            />
            <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2">
              {AWARDS.map((award, idx) => (
              <motion.div
                key={award.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.1, ease: 'easeOut' }}
                style={{ perspective: 900 }}
              >
                <motion.button
                  type="button"
                  onClick={() => setSelectedAward(award)}
                  aria-label={`Inspect ${award.title}`}
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: [0, -3, 0],
                          rotateZ: [0, -0.45, 0.45, 0],
                          rotateY: [0, -1.5, 1.5, 0],
                        }
                  }
                  whileHover={
                    shouldReduceMotion ? undefined : { y: -5, scale: 1.012, rotateZ: -0.6 }
                  }
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                  transition={{
                    y: {
                      duration: 3.6,
                      repeat: Infinity,
                      repeatDelay: 2.6,
                      delay: idx * 0.9,
                      ease: 'easeInOut',
                    },
                    rotateZ: {
                      duration: 3.6,
                      repeat: Infinity,
                      repeatDelay: 2.6,
                      delay: idx * 0.9,
                      ease: 'easeInOut',
                    },
                    rotateY: {
                      duration: 3.6,
                      repeat: Infinity,
                      repeatDelay: 2.6,
                      delay: idx * 0.9,
                      ease: 'easeInOut',
                    },
                    scale: { type: 'spring', stiffness: 300, damping: 24 },
                  }}
                  className="group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-amber-500/30 bg-[#10192b]/90 p-4 text-left shadow-[0_14px_34px_-10px_rgba(0,0,0,0.65)] transition-[border-color,box-shadow] duration-200 hover:border-amber-400/60 hover:shadow-[0_18px_40px_-12px_rgba(217,119,6,0.22)] focus-visible:ring-2 focus-visible:ring-amber-400 sm:p-5"
                >
                  {/* CSS-only diagonal gold sheen sweep on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/3 z-20 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/15 to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-out group-hover:translate-x-[420%] group-hover:opacity-100 motion-reduce:hidden"
                  />

                  {/* Banner Image */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-amber-400/20 bg-obsidian">
                    <img
                      src={award.imageUrl}
                      alt={award.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
                    />

                    {/* Optional subtle top-left star accent for 2025 card */}
                    {award.hasCornerStar && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 left-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/75 text-amber-300 ring-1 ring-amber-400/40 backdrop-blur-sm"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                    )}

                    {/* Year Pill Badge */}
                    <span className="absolute top-2.5 right-2.5 rounded-full border border-amber-400/40 bg-slate-950/80 px-2.5 py-0.5 font-label text-[11px] font-bold tracking-wide text-amber-300 backdrop-blur-sm">
                      {award.year}
                    </span>
                  </div>

                  {/* Card Details */}
                  <div className="mt-4 flex flex-1 flex-col justify-between px-0.5">
                    <div>
                      <h3 className="font-display text-base font-bold tracking-wide text-[#f4d47c] uppercase sm:text-lg">
                        {award.title}
                      </h3>
                      <p className="mt-1 font-display text-sm font-bold tracking-wide text-white uppercase">
                        {award.recipient}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-[13px]">
                        {award.citation}
                      </p>
                    </div>

                    <div className="mt-3 border-t border-white/10 pt-2.5">
                      <p className="text-xs leading-snug text-slate-300/85">
                        {award.footnote}
                      </p>
                    </div>
                  </div>
                </motion.button>
              </motion.div>
            ))}
            </div>
          </div>
        </div>

        {/* Inspect Award Lightbox Modal */}
        <AnimatePresence>
          {selectedAward && (
            <motion.div
              key="award-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedAward(null)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="award-modal-title"
              className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-xs"
            >
              <motion.div
                key={selectedAward.id}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-3xl overflow-hidden rounded-2xl border border-amber-300/35 bg-[#101a2c] text-white shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-amber-300/20 px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-[#f4d47c]" />
                    <span className="rounded-full bg-gradient-to-b from-[#f4d47c] to-[#c78b20] px-2.5 py-0.5 font-label text-[11px] font-extrabold text-obsidian">
                      {selectedAward.year}
                    </span>
                    <span id="award-modal-title" className="font-display text-sm font-bold text-[#f4d47c] sm:text-base">
                      {selectedAward.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedAward(null)}
                    aria-label="Close award preview"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-300/25 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-4 sm:p-6">
                  <div className="overflow-hidden rounded-xl border border-amber-300/25 bg-obsidian">
                    <img
                      src={selectedAward.imageUrl}
                      alt={selectedAward.imageAlt}
                      className="max-h-[65vh] w-full object-contain"
                    />
                  </div>
                  <div className="mt-4 space-y-1 text-center">
                    <p className="font-display text-base font-bold tracking-wide text-white uppercase">
                      {selectedAward.recipient}
                    </p>
                    <p className="text-sm text-amber-100/95">{selectedAward.citation}</p>
                    <p className="pt-1 text-xs text-slate-300">{selectedAward.footnote}</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
