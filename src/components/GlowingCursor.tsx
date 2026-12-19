import { useEffect, useRef, useState } from 'react';

export function GlowingCursor() {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const canHover = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced) return;

    setEnabled(true);

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.5;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;
    let hovering = false;
    let rafId = 0;
    let running = false;

    const apply = () => {
      if (outerRef.current) {
        const scale = hovering ? 1.55 : 1;
        outerRef.current.style.opacity = visible ? '1' : '0';
        outerRef.current.style.transform = `translate3d(${currentX - 18}px, ${currentY - 18}px, 0) scale(${scale})`;
      }
      if (dotRef.current) {
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${targetX - 4}px, ${targetY - 4}px, 0)`;
      }
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      apply();

      if (Math.abs(targetX - currentX) < 0.25 && Math.abs(targetY - currentY) < 0.25) {
        running = false;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      const targetEl = e.target instanceof Element ? e.target : null;
      hovering = Boolean(targetEl?.closest('a, button, [role="button"], input, select, textarea'));
      apply();
      wake();
    };

    const onPointerLeave = () => {
      visible = false;
      apply();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      {/* Glowing circular outer halo */}
      <div
        ref={outerRef}
        className="absolute top-0 left-0 w-9 h-9 rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
        style={{
          border: '1px solid rgba(54, 142, 240, 0.72)',
          boxShadow: '0 0 22px rgba(29, 123, 232, 0.55), inset 0 0 12px rgba(29, 123, 232, 0.28)',
          backgroundColor: 'rgba(29, 123, 232, 0.08)',
        }}
      />
      {/* Crisp glowing inner dot */}
      <div
        ref={dotRef}
        className="absolute top-0 left-0 w-2 h-2 rounded-full opacity-0 will-change-transform"
        style={{
          backgroundColor: '#7CC0FF',
          boxShadow: '0 0 10px rgba(124, 192, 255, 0.95)',
        }}
      />
    </div>
  );
}
