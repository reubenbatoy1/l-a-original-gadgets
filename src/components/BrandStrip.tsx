interface BrandItem {
  name: string;
  src: string;
}

const BRAND_LOGOS: BrandItem[] = [
  { name: 'HP', src: '/assets/brands/HP.svg' },
  { name: 'Lenovo', src: '/assets/brands/lenovo.svg' },
  { name: 'Dell', src: '/assets/brands/dell.svg' },
  { name: 'ASUS', src: '/assets/brands/asus.svg' },
  { name: 'Acer', src: '/assets/brands/acer.svg' },
  { name: 'Intel', src: '/assets/brands/intel.svg' },
  { name: 'AMD', src: '/assets/brands/AMD.svg' },
  { name: 'AMD Ryzen', src: '/assets/brands/ryzen.svg' },
  { name: 'NVIDIA', src: '/assets/brands/nvidia.svg' },
  { name: 'Toshiba', src: '/assets/brands/Toshiba.svg' },
  { name: 'NEC', src: '/assets/brands/NEC.svg' },
  { name: 'Sony', src: '/assets/brands/sony.svg' },
  { name: 'Inplay', src: '/assets/brands/inplay.svg' },
];

function BrandLogoTile({ brand }: { brand: BrandItem }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center px-3 py-1 sm:px-4"
      title={brand.name}
    >
      <div className="flex items-center justify-center px-2 py-1 transition-colors dark:rounded-xl dark:bg-white/95 dark:px-3.5 dark:py-1.5 dark:shadow-xs">
        <img
          src={brand.src}
          alt={brand.name}
          loading="lazy"
          className="h-8 w-auto max-w-[128px] object-contain opacity-85 transition-all duration-200 hover:scale-105 hover:opacity-100 sm:h-9"
        />
      </div>
    </div>
  );
}

export function BrandStrip() {
  return (
    <section
      aria-label="Trusted brands we carry"
      className="border-y border-surface-container bg-surface-container-lowest py-6"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-10">
        <span className="shrink-0 text-center font-label text-xs font-bold tracking-widest text-secondary uppercase lg:text-left">
          Trusted Brands We Carry
        </span>

        <div className="marquee-wrapper relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="animate-marquee-rtl items-center">
            {BRAND_LOGOS.map((brand) => (
              <BrandLogoTile key={`first-${brand.name}`} brand={brand} />
            ))}
            {BRAND_LOGOS.map((brand) => (
              <div key={`dup-${brand.name}`} aria-hidden="true">
                <BrandLogoTile brand={brand} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
