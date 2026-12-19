import { useEffect, useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { createCopperWorldScene } from '../three/copperWorldScene';

interface HeroSectionProps {
  active: boolean;
  onExploreEfx: () => void;
  onViewFleet: () => void;
}

export function HeroSection({ active, onExploreEfx, onViewFleet }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const controller = createCopperWorldScene(mountEl);
    if (!controller) return;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      controller.setPointer(nx, ny);
    };

    const onResize = () => {
      if (!mountEl) return;
      controller.resize(mountEl.clientWidth, mountEl.clientHeight);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      controller.dispose();
    };
  }, [active]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#090807] pt-16"
    >
      {/* Back Page Layer: 3D World of Floating Rusted Copper Mechanical Artifacts reappearing after loader exit */}
      <div
        ref={canvasMountRef}
        data-testid="copper-world-bg"
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full pointer-events-none transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          active ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.08]'
        }`}
      />

      {/* Subtle warm radial depth vignette separating foreground typography from floating copper */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(9,8,7,0.18)_0%,rgba(9,8,7,0.46)_68%,rgba(9,8,7,0.82)_100%)]"
      />

      {/* Bottom edge blend into dark obsidian sections */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none bg-[linear-gradient(to_bottom,transparent,rgba(11,13,17,1))]"
      />

      {/* Front Page Layer: Clean, Focused ASME Editorial Plane */}
      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center py-20">
        <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#e09454] mb-4 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          National Institute of Technology Rourkela
        </p>

        <h1 className="font-display text-[clamp(4.75rem,13vw,9.75rem)] font-bold tracking-[0.06em] leading-[0.88] text-[#f5efe8] drop-shadow-[0_14px_38px_rgba(0,0,0,0.88)]">
          ASME
        </h1>

        <p className="mt-5 text-base sm:text-lg text-[#d2c4b4] tracking-[0.04em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
          Official ASME Student Section
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onExploreEfx}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D7BE8] hover:bg-[#368EF0] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
          >
            Explore EFX
            <ArrowDownRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onViewFleet}
            className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[#f5efe8] bg-[#14110f]/85 border border-[#d98744]/40 hover:border-[#f0aa6e] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-[2px]"
          >
            Our Fleet
          </button>
        </div>
      </div>
    </section>
  );
}
