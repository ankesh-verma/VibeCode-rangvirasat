import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DEFAULT_HERO_SLIDES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ArtworkImage } from './IndianMotifs';

export function HeroCarousel() {
  const { navigate } = useStore();
  const slides = DEFAULT_HERO_SLIDES;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const next = useCallback(() => {
    setActive((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prev = useCallback(() => {
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) next();
      else prev();
    }
    touchStartX.current = null;
    setPaused(false);
  };

  const current = slides[active];

  return (
    <section
      aria-label="Featured handmade artworks carousel"
      className="relative w-full overflow-hidden bg-[#142136]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="relative h-[520px] sm:h-[560px] lg:h-[620px] w-full">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            aria-hidden={index !== active}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              index === active ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <ArtworkImage
              src={slide.imageUrl}
              alt={`${slide.title} – ${slide.subtitle}`}
              loading={index === 0 ? 'eager' : 'lazy'}
              fallbackTitle={slide.title}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628]/90 via-[#0A1628]/42 to-[#0A1628]/18" />
          </div>
        ))}

        {/* Content overlay */}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-14 sm:pb-16">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm tracking-[0.14em] text-[#F4A623] font-medium mb-2.5">
              {current.accentLabel} · {current.subtitle}
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[58px] font-semibold leading-[1.06] text-[#FAF9F5]">
              {current.title}
            </h1>
            <p className="mt-3.5 text-sm sm:text-base text-[#FAF9F5]/88 leading-relaxed max-w-xl">
              {current.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate({ page: 'product', slug: current.targetSlug })}
                className="px-6 py-3 bg-[#F4A623] text-[#142136] text-sm font-semibold rounded-sm hover:bg-[#D6A52A] transition-colors cursor-pointer whitespace-nowrap"
              >
                Shop Now
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: current.categorySlug })}
                className="px-6 py-3 bg-[#FAF9F5]/12 backdrop-blur-sm border border-[#FAF9F5]/45 text-[#FAF9F5] text-sm font-medium rounded-sm hover:bg-[#FAF9F5]/24 transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Collection
              </button>
            </div>
          </div>
        </div>

        {/* Left & right arrows */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous artwork slide"
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#142136]/60 hover:bg-[#0F2342] text-[#FAF9F5] border border-[#FAF9F5]/25 flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={next}
          aria-label="Next artwork slide"
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#142136]/60 hover:bg-[#0F2342] text-[#FAF9F5] border border-[#FAF9F5]/25 flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Pagination dots */}
        <div
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5"
          role="tablist"
          aria-label="Carousel slide indicators"
        >
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`View slide ${idx + 1}: ${slide.title}`}
              onClick={() => setActive(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === active ? 'w-8 bg-[#F4A623]' : 'w-2 bg-[#FAF9F5]/50 hover:bg-[#FAF9F5]'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
