import { useEffect, useRef, useState } from 'react';
import { createCopperWorldScene, type CopperWorldController } from '../three/copperWorldScene';
import { clampPercent } from '../utils/gearMath';

interface EntranceLoaderProps {
  onComplete: () => void;
}

const TOTAL_BLOCKS = 20;

const BOOT_STEPS = [
  { threshold: 0, label: 'INIT COPPER VAULT' },
  { threshold: 22, label: 'MOUNT DRIVETRAIN & GEARS' },
  { threshold: 45, label: 'CALIBRATE EHPVC TRIKE' },
  { threshold: 68, label: 'SYNC IAM3D QUADCOPTER' },
  { threshold: 88, label: 'LOAD SECTION ARCHIVE' },
] as const;

export function EntranceLoader({ onComplete }: EntranceLoaderProps) {
  const bgMountRef = useRef<HTMLDivElement | null>(null);
  const copperCtrlRef = useRef<CopperWorldController | null>(null);
  const exitStartedRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [zoomingOut, setZoomingOut] = useState(false);

  useEffect(() => {
    const mountEl = bgMountRef.current;
    const ctrl = mountEl ? createCopperWorldScene(mountEl) : null;
    copperCtrlRef.current = ctrl;

    const onPointerMove = (e: PointerEvent) => {
      if (!ctrl) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      ctrl.setPointer(nx, ny);
    };

    const onResize = () => {
      if (!ctrl || !mountEl) return;
      ctrl.resize(mountEl.clientWidth, mountEl.clientHeight);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const start = performance.now();
    // Deliberately slower, smoother CRT block load (4.3s)
    const loadMs = 4300;
    const holdMs = 220;
    const exitMs = 900;
    let rafId = 0;

    const runExit = () => {
      if (exitStartedRef.current) return;
      exitStartedRef.current = true;
      setZoomingOut(true);
      const exitStart = performance.now();

      const exitStep = (now: number) => {
        const et = Math.min(1, (now - exitStart) / exitMs);
        copperCtrlRef.current?.setExitProgress(et);
        if (et < 1) {
          rafId = requestAnimationFrame(exitStep);
        } else {
          onComplete();
        }
      };

      rafId = requestAnimationFrame(exitStep);
    };

    let holdTimer = 0;

    const step = (now: number) => {
      if (exitStartedRef.current) return;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / loadMs);
      const eased = t < 0.85 ? (t / 0.85) * 0.9 : 0.9 + ((t - 0.85) / 0.15) * 0.1;
      const next = clampPercent(eased * 100);
      setProgress(next);

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setProgress(100);
        holdTimer = window.setTimeout(runExit, holdMs);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(holdTimer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      ctrl?.dispose();
      copperCtrlRef.current = null;
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setZoomingOut(true);
    const exitStart = performance.now();
    const skipExitMs = 360;
    const exitStep = (now: number) => {
      const et = Math.min(1, (now - exitStart) / skipExitMs);
      copperCtrlRef.current?.setExitProgress(et);
      if (et < 1) {
        requestAnimationFrame(exitStep);
      } else {
        onComplete();
      }
    };
    requestAnimationFrame(exitStep);
  };

  const filledBlocks = Math.round((progress / 100) * TOTAL_BLOCKS);
  const activeBoot = [...BOOT_STEPS].reverse().find((s) => progress >= s.threshold) ?? BOOT_STEPS[0];

  return (
    <div
      data-testid="entrance-loader"
      role="dialog"
      aria-label="ASME NIT Rourkela CRT boot loader"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090807] select-none overflow-hidden transition-opacity duration-700 ease-out px-4 ${
        zoomingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Exact same floating green-brown rusted copper gears, springs, bearings & bolts world */}
      <div
        ref={bgMountRef}
        data-testid="loader-copper-world"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Subtle warm vignette keeping CRT crisp while revealing all surrounding floating machinery */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(9,8,7,0.22)_0%,rgba(9,8,7,0.48)_68%,rgba(9,8,7,0.82)_100%)]"
      />

      {/* Retro Industrial CRT Monitor Housing zooming out when 100% hits */}
      <div
        className={`relative z-10 w-full max-w-[440px] flex flex-col items-center transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          zoomingOut ? 'scale-[2.35] opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="w-full rounded-[18px] bg-[#16181c]/95 p-3.5 sm:p-4 border border-[#3a322c] shadow-[0_32px_90px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.08)]">
          {/* Top bezel badge strip */}
          <div className="flex items-center justify-between px-2 pb-2.5 text-[10px] font-mono-tabular tracking-[0.18em] text-[#8a8279]">
            <span>ASME-CRT // MK IV</span>
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#d98744] shadow-[0_0_8px_#d98744]"
              />
              PWR
            </span>
          </div>

          {/* Curved Glass Phosphor Screen */}
          <div className="relative overflow-hidden rounded-[12px] bg-[#0a0c0b] border-[2px] border-[#050606] shadow-[inset_0_0_46px_rgba(0,0,0,0.92),inset_0_0_24px_rgba(217,135,68,0.12)] px-5 py-7 sm:px-7 sm:py-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 crt-scanlines opacity-55"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,212,170,0.09),transparent_52%)]"
            />

            <div className="relative z-10 flex flex-col">
              <div className="flex items-center justify-between font-mono-tabular text-[11px] tracking-[0.12em] text-[#d98744]/85 pb-4 border-b border-[#d98744]/20">
                <span>NITR://BOOT_SEQ</span>
                <span>CH-01</span>
              </div>

              <div className="my-6 text-center">
                <div className="font-display text-6xl sm:text-7xl font-bold tracking-[0.14em] text-[#f4cfa0] drop-shadow-[0_0_18px_rgba(217,135,68,0.45)] leading-none">
                  ASME
                </div>
                <p className="mt-2 font-mono-tabular text-[11px] tracking-[0.2em] text-[#b89772]">
                  NIT ROURKELA STUDENT SECTION
                </p>
              </div>

              <div className="flex items-baseline justify-between font-mono-tabular text-xs mb-2.5">
                <span className="text-[#c99b66] tracking-[0.08em] truncate pr-3">
                  &gt; {activeBoot.label}
                </span>
                <span
                  data-testid="loader-progress"
                  className="text-[#f4cfa0] font-semibold tracking-[0.08em] shrink-0"
                >
                  {String(progress).padStart(3, '0')}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px] p-1.5 bg-[#050606] border border-[#d98744]/40 rounded-[2px]"
              >
                {Array.from({ length: TOTAL_BLOCKS }).map((_, idx) => {
                  const isLit = idx < filledBlocks;
                  const isHead = idx === filledBlocks - 1 && progress < 100;
                  return (
                    <span
                      key={idx}
                      className={`h-5 sm:h-6 transition-colors duration-100 ${
                        isHead
                          ? 'bg-[#ffe0b2] shadow-[0_0_10px_rgba(255,212,150,0.85)]'
                          : isLit
                            ? 'bg-[#d98744] shadow-[0_0_6px_rgba(217,135,68,0.5)]'
                            : 'bg-[#1c1a17]'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-between font-mono-tabular text-[10px] text-[#8d7458]">
                <span>00</span>
                <span>25</span>
                <span>50</span>
                <span>75</span>
                <span>100</span>
              </div>
            </div>
          </div>

          <div className="mt-3 px-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="w-1 h-2.5 rounded-[1px] bg-[#0d0e11]" />
              ))}
            </div>
            <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#7a736b]">
              PHOSPHOR AMBER · 60HZ
            </span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="w-36 h-3 mt-1 rounded-b-[6px] bg-[#121417]/95 border-x border-b border-[#252930]"
        />
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="relative z-10 mt-7 px-4 py-2 text-xs font-medium text-[#d2c4b4] bg-[#0e0c0a]/75 border border-white/20 rounded-[4px] hover:text-[#fff] hover:border-[#e09454] transition-colors cursor-pointer"
      >
        Skip intro
      </button>
    </div>
  );
}
