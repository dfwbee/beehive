import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

type CursorVariant = 'default' | 'view';

export function CursorFollower() {
  const { pathname } = useLocation();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');

  const dotRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    initialized: false,
  });
  const variantRef = useRef<CursorVariant>('default');

  useEffect(() => {
    const fineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapability = () => {
      setEnabled(fineQuery.matches && !motionQuery.matches);
    };

    syncCapability();
    fineQuery.addEventListener('change', syncCapability);
    motionQuery.addEventListener('change', syncCapability);

    return () => {
      fineQuery.removeEventListener('change', syncCapability);
      motionQuery.removeEventListener('change', syncCapability);
    };
  }, []);

  // Reset hover morph state on route change so indicator never sticks
  useEffect(() => {
    variantRef.current = 'default';
    setVariant('default');
  }, [pathname]);

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }

    let rafId = 0;

    const tick = () => {
      const p = posRef.current;
      const el = dotRef.current;

      if (el && p.initialized) {
        p.currentX += (p.targetX - p.currentX) * 0.18;
        p.currentY += (p.targetY - p.currentY) * 0.18;
        el.style.transform = `translate3d(${p.currentX.toFixed(2)}px, ${p.currentY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const updateVariantFromTarget = (target: Element | null) => {
      const hitView = Boolean(target?.closest?.('[data-cursor="view"]'));
      const nextVariant: CursorVariant = hitView ? 'view' : 'default';

      if (nextVariant !== variantRef.current) {
        variantRef.current = nextVariant;
        setVariant(nextVariant);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const p = posRef.current;

      if (!p.initialized) {
        p.initialized = true;
        p.currentX = e.clientX;
        p.currentY = e.clientY;
        setVisible(true);
      }

      p.targetX = e.clientX;
      p.targetY = e.clientY;

      updateVariantFromTarget(e.target as Element | null);
    };

    const handleScroll = () => {
      const p = posRef.current;
      if (!p.initialized) return;
      updateVariantFromTarget(document.elementFromPoint(p.targetX, p.targetY));
    };

    const handleMouseLeave = () => {
      posRef.current.initialized = false;
      variantRef.current = 'default';
      setVariant('default');
      setVisible(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('blur', handleMouseLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('blur', handleMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isView = variant === 'view';

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-50 pointer-events-none select-none flex items-center justify-center rounded-full transition-[width,height,background-color,border-color,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? 'opacity-100' : 'opacity-0'
      } ${
        isView
          ? 'w-14 h-14 bg-[#C68642]/95 border border-[#F3E6D8]/45 shadow-[0_10px_28px_rgba(0,0,0,0.38)]'
          : 'w-3 h-3 bg-[#F3E6D8]/85 border border-[#1F140E]/45'
      }`}
    >
      <span
        className={`font-index text-[10px] tracking-[0.14em] uppercase text-[#1F140E] font-semibold transition-all duration-200 ${
          isView ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
      >
        view
      </span>
    </div>
  );
}
