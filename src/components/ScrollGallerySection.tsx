import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/clubSeed';

const TOTAL = GALLERY_ITEMS.length;

export function ScrollGallerySection() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [floatIndex, setFloatIndex] = useState(0);
  const dragStartXRef = useRef<number | null>(null);
  const dragStartIdxRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  // Drive coverflow position smoothly from vertical scroll inside the tall sticky stage
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let rafId = 0;
    const syncFromScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const raw = (-rect.top) / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      const linear = clamped * (TOTAL - 1);
      // Gentle dwell-and-glide curve so each photo rests crisply in the center while scrolling
      const base = Math.floor(linear);
      const frac = linear - base;
      const easedFrac =
        frac < 0.25 ? 0 : frac > 0.75 ? 1 : (frac - 0.25) / 0.5;
      const smooth = easedFrac * easedFrac * (3 - 2 * easedFrac);
      setFloatIndex(Math.min(TOTAL - 1, base + smooth));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Scroll the page to center a specific gallery index cleanly
  const scrollToSlide = (targetIdx: number) => {
    const clampedIdx = Math.max(0, Math.min(TOTAL - 1, targetIdx));
    const wrapper = wrapperRef.current;
    if (!wrapper) {
      setFloatIndex(clampedIdx);
      return;
    }
    const rect = wrapper.getBoundingClientRect();
    const absTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
    const frac = TOTAL > 1 ? clampedIdx / (TOTAL - 1) : 0;
    window.scrollTo({ top: absTop + frac * scrollable, behavior: 'smooth' });
  };

  // Horizontal touch/mouse swipe support for mobile & desktop
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX;
    dragStartIdxRef.current = Math.round(floatIndex);
    setIsDragging(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    setIsDragging(false);
    if (Math.abs(dx) > 42) {
      const next = dx < 0 ? dragStartIdxRef.current + 1 : dragStartIdxRef.current - 1;
      scrollToSlide(next);
    }
  };

  const activeIdx = Math.round(floatIndex);

  return (
    <section
      id="gallery"
      className="bg-[#0B0D11] border-t border-white/10 scroll-mt-16"
    >
      {/* Tall scroll container gives each photo a calm dedicated scroll step */}
      <div
        ref={wrapperRef}
        data-testid="layered-gallery-track"
        style={{ height: `${Math.max(240, TOTAL * 52)}vh` }}
        className="relative"
      >
        <div className="sticky top-0 h-[100svh] flex flex-col justify-center overflow-hidden pt-16 pb-8">
          {/* Centered Simple Title (zero filter buttons) */}
          <div className="text-center px-4 mb-6 sm:mb-8">
            <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[0.06em] text-[#E6EAF0]">
              Gallery
            </h2>
          </div>

          {/* Layered Faded Coverflow Stack */}
          <div
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative w-full max-w-[1280px] mx-auto h-[340px] sm:h-[430px] md:h-[470px] touch-pan-y select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {GALLERY_ITEMS.map((item, idx) => {
              const delta = idx - floatIndex;
              const absD = Math.abs(delta);
              if (absD > 3.6) return null;

              // Spread stacked faded photos smoothly out to left & right sides
              const txPercent = delta * 42;
              const scale = Math.max(0.54, 1 - absD * 0.16);
              const opacity = Math.max(0.12, 1 - absD * 0.34);
              const blurPx = Math.min(5, Math.max(0, (absD - 0.14) * 2.2));
              const zIndex = Math.round(40 - absD * 10);
              const isFront = absD < 0.36;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!isFront) scrollToSlide(idx);
                  }}
                  aria-label={`${item.title} (${idx + 1} of ${TOTAL})`}
                  style={{
                    transform: `translate(-50%, -50%) translateX(${txPercent}%) scale(${scale})`,
                    opacity,
                    filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                    zIndex,
                  }}
                  className={`absolute left-1/2 top-1/2 w-[78vw] sm:w-[62vw] max-w-[660px] aspect-[16/10] rounded-[6px] overflow-hidden bg-[#12161D] border transition-[border-color,box-shadow] duration-200 ${
                    isFront
                      ? 'border-[#e8a882]/80 shadow-[0_26px_70px_rgba(0,0,0,0.78),0_0_46px_rgba(224,148,84,0.22)] cursor-default'
                      : 'border-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.62)] cursor-pointer'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover transition-[filter,transform] duration-300 ${
                      isFront ? 'brightness-105 saturate-110 scale-[1.01]' : 'brightness-75 saturate-75'
                    }`}
                  />
                  {/* Subtle bottom gradient & caption solely on the active front photo */}
                  <div
                    className={`absolute inset-x-0 bottom-0 px-5 pt-10 pb-4 text-left bg-[linear-gradient(to_top,rgba(8,10,13,0.95)_0%,rgba(8,10,13,0.68)_52%,transparent_100%)] transition-opacity duration-200 ${
                      isFront ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <p className="font-mono-tabular text-[11px] tracking-[0.12em] text-[#e09454]">
                      {String(idx + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')} · {item.year}
                    </p>
                    <p className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-[#f5efe8] leading-tight">
                      {item.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Minimal unobtrusive navigation indicator */}
          <div className="mt-6 flex items-center justify-center gap-4 px-4">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIdx - 1)}
              disabled={activeIdx === 0}
              aria-label="Previous photo"
              className="w-9 h-9 inline-flex items-center justify-center rounded-[4px] border border-white/15 text-[#E6EAF0] hover:border-white/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2" aria-label="Gallery slide indicator">
              {GALLERY_ITEMS.map((item, idx) => (
                <button
                  key={`dot-${item.id}`}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`View photo ${idx + 1}: ${item.title}`}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    idx === activeIdx
                      ? 'w-7 bg-[#e09454]'
                      : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollToSlide(activeIdx + 1)}
              disabled={activeIdx === TOTAL - 1}
              aria-label="Next photo"
              className="w-9 h-9 inline-flex items-center justify-center rounded-[4px] border border-white/15 text-[#E6EAF0] hover:border-white/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
