import { useEffect, useRef, useState } from 'react';
import { TIMELINE_MILESTONES } from '../data/clubSeed';
import {
  createMorphingVehicleScene,
  type MorphVehicleController,
} from '../three/morphingVehicleScene';

// Continuous unboxed oxbow S-curve path in viewBox coordinates (0..1200 wide, 0..3440 tall).
// Ten alternating right/left apexes give every timestamp (1..5 HPBV, 6..10 Quadcopter Drone)
// its own bend with open breathing space opposite it for its milestone card.
const ROAD_VIEWBOX_W = 1200;
const ROAD_VIEWBOX_H = 3440;
const OXBOW_PATH_D = [
  'M 600 40',
  'C 600 120, 980 120, 980 280',
  'C 980 440, 220 440, 220 600',
  'C 220 760, 980 760, 980 920',
  'C 980 1080, 220 1080, 220 1240',
  'C 220 1400, 980 1400, 980 1560',
  'C 980 1720, 220 1720, 220 1880',
  'C 220 2040, 980 2040, 980 2200',
  'C 980 2360, 220 2360, 220 2520',
  'C 220 2680, 980 2680, 980 2840',
  'C 980 3000, 220 3000, 220 3160',
  'C 220 3310, 600 3310, 600 3400',
].join(' ');

const APEX_TARGETS = [
  { x: 980, y: 280, side: 'left' as const },
  { x: 220, y: 600, side: 'right' as const },
  { x: 980, y: 920, side: 'left' as const },
  { x: 220, y: 1240, side: 'right' as const },
  { x: 980, y: 1560, side: 'left' as const },
  { x: 220, y: 1880, side: 'right' as const },
  { x: 980, y: 2200, side: 'left' as const },
  { x: 220, y: 2520, side: 'right' as const },
  { x: 980, y: 2840, side: 'left' as const },
  { x: 220, y: 3160, side: 'right' as const },
];

interface JunctionCoord {
  xPct: number;
  yPct: number;
  frac: number;
  side: 'left' | 'right';
}

export function ScrollTimelineSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackWrapperRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const roadPathRef = useRef<SVGPathElement | null>(null);
  const progressPathRef = useRef<SVGPathElement | null>(null);
  const vehicleOverlayRef = useRef<HTMLDivElement | null>(null);
  const desktopCanvasMountRef = useRef<HTMLDivElement | null>(null);
  const mobileCanvasMountRef = useRef<HTMLDivElement | null>(null);
  const mobileProgressRef = useRef<HTMLDivElement | null>(null);
  const mobileVehicleRef = useRef<HTMLDivElement | null>(null);
  const junctionFracsRef = useRef<number[]>(
    APEX_TARGETS.map((_, i) => (i + 0.5) / APEX_TARGETS.length)
  );
  const morphSpanRef = useRef<{ start: number; end: number }>({ start: 0.44, end: 0.56 });

  const [activeIndex, setActiveIndex] = useState(0);
  const [vehicleLabel, setVehicleLabel] = useState<'HPBV' | 'Morph' | 'Quadcopter'>('HPBV');
  const [junctionCoords, setJunctionCoords] = useState<JunctionCoord[]>(() =>
    APEX_TARGETS.map((a, i) => ({
      xPct: (a.x / ROAD_VIEWBOX_W) * 100,
      yPct: (a.y / ROAD_VIEWBOX_H) * 100,
      frac: (i + 0.5) / APEX_TARGETS.length,
      side: a.side,
    }))
  );

  // Compute exact morph fraction [0 = HPBV, 0.5 = mid-burst, 1 = Quadcopter] between stops 5 & 6
  const computeMorph = (frac: number) => {
    const { start, end } = morphSpanRef.current;
    if (frac <= start) return 0;
    if (frac >= end) return 1;
    return (frac - start) / Math.max(0.001, end - start);
  };

  useEffect(() => {
    const pathEl = roadPathRef.current;
    const progressEl = progressPathRef.current;
    const wrapperEl = trackWrapperRef.current;
    if (!pathEl || !progressEl || !wrapperEl) return;

    const totalLen = pathEl.getTotalLength();
    progressEl.style.strokeDasharray = `${totalLen}`;
    progressEl.style.strokeDashoffset = `${totalLen}`;

    const samples = 700;
    const sampledPoints = Array.from({ length: samples + 1 }, (_, i) => {
      const f = i / samples;
      const pt = pathEl.getPointAtLength(f * totalLen);
      return { f, x: pt.x, y: pt.y };
    });

    const computed: JunctionCoord[] = APEX_TARGETS.map((target) => {
      let best = sampledPoints[0];
      let bestDistSq = Infinity;
      for (const s of sampledPoints) {
        const dx = s.x - target.x;
        const dy = s.y - target.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          best = s;
        }
      }
      return {
        xPct: (best.x / ROAD_VIEWBOX_W) * 100,
        yPct: (best.y / ROAD_VIEWBOX_H) * 100,
        frac: best.f,
        side: target.side,
      };
    });
    junctionFracsRef.current = computed.map((c) => c.frac);
    // Burst begins slightly after stop 5 (index 4) and finishes assembling right at stop 6 (index 5)
    const f4 = computed[4]?.frac ?? 0.44;
    const f5 = computed[5]?.frac ?? 0.56;
    const pad = (f5 - f4) * 0.08;
    morphSpanRef.current = { start: f4 + pad, end: f5 - pad };
    setJunctionCoords(computed);

    // Mount a single transparent unboxed Three.js morphing vehicle controller for the visible layout
    const isDesktopViewport = () => window.innerWidth >= 768;
    const isDesktopInit = isDesktopViewport();
    const mountEl = isDesktopInit ? desktopCanvasMountRef.current : mobileCanvasMountRef.current;
    const vehicleCtrl: MorphVehicleController | null = mountEl
      ? createMorphingVehicleScene(mountEl)
      : null;

    let rafId = 0;
    let currentFrac = 0.02;
    let targetFrac = 0.02;
    let mobileCurrent = 0.02;
    let mobileTarget = 0.02;
    let lastMorphLabel: 'HPBV' | 'Morph' | 'Quadcopter' = 'HPBV';
    let lastRotorSpin = 0;
    let lastTimeMs = performance.now();
    let activeRunning = false;
    let inView = false;

    const updateLabel = (m: number) => {
      const next: 'HPBV' | 'Morph' | 'Quadcopter' =
        m < 0.08 ? 'HPBV' : m > 0.92 ? 'Quadcopter' : 'Morph';
      if (next !== lastMorphLabel) {
        lastMorphLabel = next;
        setVehicleLabel(next);
      }
    };

    const renderDesktopAt = (frac: number, timeSec: number) => {
      const clamped = Math.max(0, Math.min(1, frac));
      const len = clamped * totalLen;
      const pt = pathEl.getPointAtLength(len);
      const ahead = pathEl.getPointAtLength(Math.min(totalLen, len + 12));
      const behind = pathEl.getPointAtLength(Math.max(0, len - 12));

      const rect = wrapperEl.getBoundingClientRect();
      const scaleX = rect.width > 0 ? rect.width / ROAD_VIEWBOX_W : 1;
      const scaleY = rect.height > 0 ? rect.height / ROAD_VIEWBOX_H : 1;
      const dx = (ahead.x - behind.x) * scaleX;
      const dy = (ahead.y - behind.y) * scaleY;
      const headingRad = Math.atan2(dy, dx);

      // Gentle curvature banking on tight S-curve bends
      const ahead2 = pathEl.getPointAtLength(Math.min(totalLen, len + 45));
      const heading2 = Math.atan2((ahead2.y - ahead.y) * scaleY, (ahead2.x - ahead.x) * scaleX);
      let dAngle = heading2 - headingRad;
      while (dAngle > Math.PI) dAngle -= Math.PI * 2;
      while (dAngle < -Math.PI) dAngle += Math.PI * 2;
      const bankRad = Math.max(-0.32, Math.min(0.32, dAngle * 1.4));

      progressEl.style.strokeDashoffset = `${totalLen - len}`;

      if (vehicleOverlayRef.current) {
        const xPct = (pt.x / ROAD_VIEWBOX_W) * 100;
        const yPct = (pt.y / ROAD_VIEWBOX_H) * 100;
        vehicleOverlayRef.current.style.left = `${xPct.toFixed(3)}%`;
        vehicleOverlayRef.current.style.top = `${yPct.toFixed(3)}%`;
      }

      const morph = computeMorph(clamped);
      updateLabel(morph);

      if (vehicleCtrl && rect.width > 0 && isDesktopViewport()) {
        vehicleCtrl.setState({
          headingRad,
          bankRad,
          morph,
          wheelSpin: clamped * 44,
          rotorAngle: lastRotorSpin + clamped * 28,
          timeSec,
        });
      }
    };

    const renderMobileAt = (frac: number, timeSec: number) => {
      const clamped = Math.max(0, Math.min(1, frac));
      if (mobileProgressRef.current) {
        mobileProgressRef.current.style.height = `${(clamped * 100).toFixed(2)}%`;
      }
      if (mobileVehicleRef.current) {
        mobileVehicleRef.current.style.top = `${(clamped * 100).toFixed(2)}%`;
      }
      const morph = clamped < 0.43 ? 0 : clamped > 0.55 ? 1 : (clamped - 0.43) / 0.12;
      updateLabel(morph);
      if (vehicleCtrl && !isDesktopViewport()) {
        vehicleCtrl.setState({
          headingRad: Math.PI / 2,
          bankRad: 0,
          morph,
          wheelSpin: clamped * 38,
          rotorAngle: lastRotorSpin + clamped * 28,
          timeSec,
        });
      }
    };

    const findClosestMilestone = (frac: number) => {
      let closest = 0;
      let bestDist = Infinity;
      junctionFracsRef.current.forEach((f, idx) => {
        const d = Math.abs(frac - f);
        if (d < bestDist) {
          bestDist = d;
          closest = idx;
        }
      });
      return closest;
    };

    const tick = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTimeMs) / 1000));
      lastTimeMs = nowMs;
      lastRotorSpin += dt * 15;
      const timeSec = nowMs * 0.001;

      const isSwEarly = vehicleCtrl?.isSoftwareGl ?? true;
      const lerpFactor = isSwEarly ? 0.55 : 0.15;
      currentFrac += (targetFrac - currentFrac) * lerpFactor;
      mobileCurrent += (mobileTarget - mobileCurrent) * lerpFactor;

      const eps = isSwEarly ? 0.008 : 0.0007;
      const desktopMoving = Math.abs(targetFrac - currentFrac) > eps;
      const mobileMoving = Math.abs(mobileTarget - mobileCurrent) > eps;
      if (!desktopMoving) currentFrac = targetFrac;
      if (!mobileMoving) mobileCurrent = mobileTarget;

      if (isDesktopViewport()) {
        renderDesktopAt(currentFrac, timeSec);
      } else {
        renderMobileAt(mobileCurrent, timeSec);
      }

      // Keep rotor animation alive only when drone is visible in viewport, otherwise sleep
      const activeMorph = isDesktopViewport()
        ? computeMorph(currentFrac)
        : mobileCurrent < 0.43
          ? 0
          : mobileCurrent > 0.55
            ? 1
            : (mobileCurrent - 0.43) / 0.12;
      const isSw = vehicleCtrl?.isSoftwareGl ?? true;
      const needsRotorLoop = !isSw && inView && activeMorph > 0.35;

      if (desktopMoving || mobileMoving || needsRotorLoop) {
        rafId = requestAnimationFrame(tick);
      } else {
        activeRunning = false;
      }
    };

    const wake = () => {
      if (activeRunning) return;
      activeRunning = true;
      lastTimeMs = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const viewportMid = window.innerHeight * 0.52;
      const desktopRect = wrapperEl.getBoundingClientRect();
      const mobileEl = mobileTrackRef.current;

      if (desktopRect.height > 0) {
        const raw = (viewportMid - desktopRect.top) / Math.max(1, desktopRect.height);
        targetFrac = Math.max(0.012, Math.min(0.988, raw));
        setActiveIndex(findClosestMilestone(targetFrac));
      } else if (mobileEl) {
        const mRect = mobileEl.getBoundingClientRect();
        const rawM = (viewportMid - mRect.top) / Math.max(1, mRect.height);
        mobileTarget = Math.max(0.015, Math.min(0.985, rawM));
        const idx = Math.min(
          TIMELINE_MILESTONES.length - 1,
          Math.max(0, Math.round(mobileTarget * (TIMELINE_MILESTONES.length - 1)))
        );
        setActiveIndex(idx);
      }

      wake();
    };

    const onResize = () => {
      if (vehicleCtrl) {
        const targetMount = isDesktopViewport()
          ? desktopCanvasMountRef.current
          : mobileCanvasMountRef.current;
        if (targetMount) {
          vehicleCtrl.resize(targetMount.clientWidth, targetMount.clientHeight);
        }
      }
      onScroll();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) wake();
      },
      { threshold: 0.01 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);

    if (isDesktopViewport()) {
      renderDesktopAt(0.02, 0);
    } else {
      renderMobileAt(0.02, 0);
    }
    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      vehicleCtrl?.dispose();
    };
  }, []);

  const jumpToJunction = (idx: number) => {
    const wrapperEl = trackWrapperRef.current;
    if (wrapperEl && wrapperEl.getBoundingClientRect().height > 0) {
      const rect = wrapperEl.getBoundingClientRect();
      const absTop = window.scrollY + rect.top;
      const targetScrollY =
        absTop + (junctionFracsRef.current[idx] ?? 0) * rect.height - window.innerHeight * 0.48;
      window.scrollTo({ top: Math.max(0, targetScrollY), behavior: 'smooth' });
      return;
    }

    const mobileCard = document.getElementById(`mobile-milestone-${idx}`);
    mobileCard?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Midpoint coordinate between stop 5 and stop 6 for the transform cue label
  const morphCueY =
    junctionCoords[4] && junctionCoords[5]
      ? (junctionCoords[4].yPct + junctionCoords[5].yPct) * 0.5
      : 50;

  return (
    <section
      id="data"
      ref={sectionRef}
      className="relative bg-[#0B0D11] border-t border-white/10 pt-24 pb-28 scroll-mt-16 overflow-x-clip"
    >
      {/* Full-width Editorial Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] text-[#1D7BE8] mb-3">
              03. Section Timeline · 01-05 HPBV · 06-10 Quadcopter
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#E6EAF0] leading-[1.02] balance-text">
              Ten milestones from HPBV trike to quadcopter drone.
            </h2>
            <p className="mt-3 text-sm text-[#98A2B3] max-w-xl">
              Scroll past stop 5 to watch the 3D blue tubular HPBV burst apart and reassemble into our 4-rotor quadcopter for the remaining five stops.
            </p>
          </div>

          {/* 10 quick-jump controls */}
          <div className="flex flex-col sm:items-end gap-2">
            <p className="font-mono-tabular text-[11px] tracking-[0.12em] text-[#98A2B3]">
              Active 3D Craft: <span className={vehicleLabel === 'Quadcopter' ? 'text-[#D99B26]' : 'text-[#1D7BE8]'}>{vehicleLabel}</span>
            </p>
            <div className="flex flex-wrap items-center gap-1 bg-[#12161D] border border-white/10 p-1 rounded-[4px] w-fit">
              {TIMELINE_MILESTONES.map((m, idx) => {
                const isDrone = m.vehicleMode === 'drone';
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => jumpToJunction(idx)}
                    aria-label={`Jump to stop ${idx + 1}: ${m.label}`}
                    className={`px-2 py-1 font-mono-tabular text-xs rounded-[3px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isCurrent
                        ? isDrone
                          ? 'bg-[#D99B26] text-[#0B0D11] font-semibold'
                          : 'bg-[#1D7BE8] text-white font-semibold'
                        : 'text-[#98A2B3] hover:text-[#E6EAF0] hover:bg-white/5'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop: Unboxed Full-Width Continuous 10-Stop S-Curve Track with Transparent 3D Vehicle */}
      <div
        ref={trackWrapperRef}
        data-testid="scroll-oxbow-timeline"
        className="hidden md:block relative w-full max-w-[1380px] mx-auto"
        style={{ height: '3040px' }}
      >
        <svg
          viewBox={`0 0 ${ROAD_VIEWBOX_W} ${ROAD_VIEWBOX_H}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Outer shoulder rail */}
          <path
            d={OXBOW_PATH_D}
            fill="none"
            stroke="rgba(230, 234, 240, 0.09)"
            strokeWidth="54"
            strokeLinecap="round"
          />
          {/* Asphalt road surface */}
          <path
            ref={roadPathRef}
            d={OXBOW_PATH_D}
            fill="none"
            stroke="#161C25"
            strokeWidth="44"
            strokeLinecap="round"
          />
          {/* Center dashed lane line */}
          <path
            d={OXBOW_PATH_D}
            fill="none"
            stroke="rgba(230, 234, 240, 0.22)"
            strokeWidth="2.5"
            strokeDasharray="16 20"
            strokeLinecap="round"
          />
          {/* Progressive cobalt path behind the 3D vehicle */}
          <path
            ref={progressPathRef}
            d={OXBOW_PATH_D}
            fill="none"
            stroke="#1D7BE8"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>

        {/* Subtle mid-track morph zone divider between stop 5 (HPBV) and stop 6 (Quadcopter) */}
        <div
          aria-hidden="true"
          style={{ top: `${morphCueY}%`, transform: 'translate(-50%, -50%)' }}
          className={`absolute left-1/2 z-[6] pointer-events-none text-center px-3 py-1 bg-[#0B0D11]/90 border border-[#D99B26]/50 rounded-[3px] transition-opacity duration-200 ${
            vehicleLabel === 'Morph' ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="font-mono-tabular text-[11px] tracking-[0.14em] text-[#D99B26] whitespace-nowrap">
            BURST &amp; TRANSFORM: HPBV TO QUADCOPTER
          </span>
        </div>

        {/* Perfectly round junction nodes on all 10 S-curve apexes */}
        {TIMELINE_MILESTONES.map((m, idx) => {
          const coord = junctionCoords[idx];
          if (!coord) return null;
          const isCurrent = idx === activeIndex;
          const passed = idx <= activeIndex;
          const isDrone = m.vehicleMode === 'drone';
          return (
            <button
              key={`node-${m.id}`}
              type="button"
              aria-label={`Jump to ${m.label}`}
              onClick={() => jumpToJunction(idx)}
              style={{
                left: `${coord.xPct}%`,
                top: `${coord.yPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute z-[10] flex items-center justify-center rounded-full border-[3px] bg-[#0B0D11] transition-all duration-200 cursor-pointer ${
                isCurrent
                  ? isDrone
                    ? 'w-9 h-9 border-[#D99B26] shadow-[0_0_20px_rgba(217,155,38,0.55)]'
                    : 'w-9 h-9 border-[#1D7BE8] shadow-[0_0_20px_rgba(29,123,232,0.55)]'
                  : passed
                    ? isDrone
                      ? 'w-7 h-7 border-[#D99B26]'
                      : 'w-7 h-7 border-[#1D7BE8]'
                    : 'w-6 h-6 border-white/35 hover:border-white/60'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isCurrent
                    ? isDrone
                      ? 'bg-[#D99B26]'
                      : 'bg-[#7CC0FF]'
                    : passed
                      ? isDrone
                        ? 'bg-[#D99B26]'
                        : 'bg-[#1D7BE8]'
                      : 'bg-[#64748B]'
                }`}
              />
            </button>
          );
        })}

        {/* Floating Unboxed Transparent 3D WebGL Vehicle (HPBV -> Burst -> Quadcopter Drone) */}
        <div
          ref={vehicleOverlayRef}
          aria-hidden="true"
          data-testid="morph-3d-vehicle"
          style={{
            left: '50%',
            top: '2%',
            transform: 'translate(-50%, -50%)',
          }}
          className="absolute z-[14] pointer-events-none w-[252px] h-[252px] will-change-transform"
        >
          <div ref={desktopCanvasMountRef} className="w-full h-full" />
        </div>

        {/* Alternating Milestone Cards tucked cleanly opposite every bend */}
        {TIMELINE_MILESTONES.map((m, idx) => {
          const coord = junctionCoords[idx];
          const isActive = idx === activeIndex;
          const isRightBent = coord?.side === 'left';
          const isDrone = m.vehicleMode === 'drone';
          return (
            <div
              key={m.id}
              style={{
                top: `${coord?.yPct ?? 10}%`,
                transform: 'translateY(-50%)',
              }}
              className={`absolute z-[16] w-[min(430px,38vw)] transition-colors duration-200 ${
                isRightBent
                  ? 'left-[4%] lg:left-[6%] text-right'
                  : 'right-[4%] lg:right-[6%] text-left'
              }`}
            >
              <button
                type="button"
                onClick={() => jumpToJunction(idx)}
                className={`w-full p-5 sm:p-6 bg-[#12161D] border rounded-[4px] transition-all duration-200 cursor-pointer ${
                  isRightBent ? 'text-right' : 'text-left'
                } ${
                  isActive
                    ? isDrone
                      ? 'border-[#D99B26] bg-[#161920]'
                      : 'border-[#1D7BE8] bg-[#141A24]'
                    : 'border-white/10 hover:border-white/30'
                }`}
              >
                <div
                  className={`flex items-center gap-2.5 text-xs text-[#98A2B3] ${
                    isRightBent ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <span
                    className={`font-mono-tabular font-medium ${
                      isDrone ? 'text-[#D99B26]' : 'text-[#1D7BE8]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')} · {m.year}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{isDrone ? 'Quadcopter' : 'HPBV'}</span>
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-bold text-[#E6EAF0] leading-tight">
                  {m.label}: {m.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#98A2B3] leading-relaxed">
                  {m.summary}
                </p>
                <p className="mt-3 pt-2.5 border-t border-white/10 text-xs font-semibold text-[#D99B26]">
                  {m.result}
                </p>
              </button>
            </div>
          );
        })}
      </div>

      {/* Mobile / Narrow Tablet: Vertical Scroll-Tracked 10-Stop Timeline with 3D Morphing Craft */}
      <div ref={mobileTrackRef} className="md:hidden relative max-w-xl mx-auto px-5 mt-6">
        <div
          aria-hidden="true"
          className="absolute left-[31px] top-3 bottom-3 w-[8px] rounded-full bg-[#161C25] border border-white/10"
        />
        <div
          ref={mobileProgressRef}
          aria-hidden="true"
          style={{ height: '0%' }}
          className="absolute left-[34px] top-3 w-[2px] bg-[#1D7BE8]"
        />
        <div
          ref={mobileVehicleRef}
          aria-hidden="true"
          style={{ top: '2%' }}
          className="absolute left-[35px] -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none w-[112px] h-[112px]"
        >
          <div ref={mobileCanvasMountRef} className="w-full h-full" />
        </div>

        <div className="space-y-6">
          {TIMELINE_MILESTONES.map((m, idx) => {
            const isDrone = m.vehicleMode === 'drone';
            return (
              <div key={m.id}>
                {idx === 5 && (
                  <div className="pl-12 mb-4">
                    <div className="px-3 py-1.5 bg-[#0B0D11] border border-[#D99B26]/50 rounded-[3px] inline-block">
                      <span className="font-mono-tabular text-[11px] tracking-[0.12em] text-[#D99B26]">
                        BURST &amp; TRANSFORM: HPBV TO QUADCOPTER
                      </span>
                    </div>
                  </div>
                )}
                <div id={`mobile-milestone-${idx}`} className="relative pl-14">
                  <span
                    aria-hidden="true"
                    className={`absolute left-[7px] top-5 w-4 h-4 rounded-full border-2 z-10 ${
                      idx === activeIndex
                        ? isDrone
                          ? 'bg-[#D99B26] border-[#E6EAF0]'
                          : 'bg-[#7CC0FF] border-[#E6EAF0]'
                        : idx < activeIndex
                          ? isDrone
                            ? 'bg-[#D99B26] border-[#E6EAF0]'
                            : 'bg-[#1D7BE8] border-[#E6EAF0]'
                          : 'bg-[#0B0D11] border-white/35'
                    }`}
                  />
                  <div
                    className={`bg-[#12161D] border rounded-[4px] p-5 transition-colors ${
                      idx === activeIndex
                        ? isDrone
                          ? 'border-[#D99B26]'
                          : 'border-[#1D7BE8]'
                        : 'border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs text-[#98A2B3]">
                      <span
                        className={`font-mono-tabular font-medium ${
                          isDrone ? 'text-[#D99B26]' : 'text-[#1D7BE8]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')} · {m.year}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{isDrone ? 'Quadcopter' : 'HPBV'}</span>
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#E6EAF0]">
                      {m.label}: {m.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#98A2B3] leading-relaxed">{m.summary}</p>
                    <p className="mt-2.5 pt-2 border-t border-white/10 text-xs font-semibold text-[#D99B26]">
                      {m.result}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
