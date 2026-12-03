import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, PhoneCall } from 'lucide-react';
import { studioConfig } from '../config/studio';
import type { ProjectItem } from '../data/projects';

const EYE_MACRO_IMAGE = '/src/assets/images/hero_eye_brown_macro_1796191650877.jpg';

// Tracks in-SPA navigation only; resets automatically on every browser reload
let hasPlayedIntroThisLoad = false;

interface SphereCardMeta {
  slotIndex: number;
  project: ProjectItem;
  ux: number;
  uy: number;
  uz: number;
  lat: number;
  lon: number;
}

interface SphereArchiveStageProps {
  projects: ProjectItem[];
  onExploreWork: () => void;
}

const HEADLINE_WORDS = [
  { text: 'We', italic: false },
  { text: 'build', italic: false },
  { text: 'digital', italic: false },
  { text: 'craft', italic: false },
  { text: 'with', italic: false },
  { text: 'intent.', italic: true },
];

export function SphereArchiveStage({ projects, onExploreWork }: SphereArchiveStageProps) {
  const alreadyVisited = hasPlayedIntroThisLoad;

  const [introProgress, setIntroProgress] = useState(alreadyVisited ? 1 : 0);
  const [showIntro, setShowIntro] = useState(!alreadyVisited);
  const [introClosing, setIntroClosing] = useState(false);
  const [introGone, setIntroGone] = useState(alreadyVisited);

  const [revealed, setRevealed] = useState(alreadyVisited);
  const [gridView, setGridView] = useState(false);
  const [isDeep, setIsDeep] = useState(false);
  const [activeLit, setActiveLit] = useState<{
    project: ProjectItem;
    slotIndex: number;
    fromGrid: boolean;
  } | null>(null);
  const [litVisible, setLitVisible] = useState(false);
  const [loadedImgs, setLoadedImgs] = useState<Record<string, boolean>>({});

  const archiveRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardFigRefs = useRef<(HTMLElement | null)[]>([]);
  const gridFigRefs = useRef<(HTMLElement | null)[]>([]);
  const litPlateRef = useRef<HTMLDivElement>(null);
  const closeResetTimerRef = useRef<number>(0);

  const introFlowRef = useRef({
    revealStarted: alreadyVisited,
    revealTimer: 0,
    backstopTimer: 0,
  });

  const camRef = useRef({
    R: 340,
    persp: 1150,
    spin: 0,
    tilt: -4,
    camZ: 0,
    dragX: 0,
    dragY: 0,
    velX: 0,
    velY: 0,
    pitchLimit: 32,
    focusedSlot: -1,
    dragging: false,
    touchPending: false,
    activePointerId: null as number | null,
    downX: 0,
    downY: 0,
    lastX: 0,
    lastY: 0,
    movedDist: 0,
    downSlot: -1,
    lastLayoutW: 0,
    lastLayoutH: 0,
    lastHeadlineOp: '',
    lastOps: [] as string[],
    lastDims: [] as string[],
    deepFlag: false,
    hovering: false,
  });

  const gridViewRef = useRef(gridView);
  gridViewRef.current = gridView;
  const litOpenRef = useRef(false);
  litOpenRef.current = Boolean(activeLit && litVisible);

  // Distribute project slots across Fibonacci sphere
  const sphereSlots = useMemo<SphereCardMeta[]>(() => {
    if (projects.length === 0) return [];
    const total = projects.length < 10 ? projects.length * 2 : projects.length;
    const GA = Math.PI * (3 - Math.sqrt(5));
    const list: SphereCardMeta[] = [];

    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * GA;
      const ux = Math.cos(theta) * rad;
      const uz = Math.sin(theta) * rad;
      const uy = -y;
      const lat = Math.asin(y) * (180 / Math.PI);
      const lon = Math.atan2(ux, uz) * (180 / Math.PI);
      const project = projects[i % projects.length];

      list.push({
        slotIndex: i,
        project,
        ux,
        uy,
        uz,
        lat,
        lon,
      });
    }
    return list;
  }, [projects]);

  const layoutSphere = useCallback(
    (force: boolean) => {
      const archiveEl = archiveRef.current;
      const stageEl = stageRef.current;
      if (!archiveEl || !stageEl) return;

      const cam = camRef.current;
      const vw = stageEl.clientWidth || window.innerWidth;
      const vh = stageEl.clientHeight || window.innerHeight;

      if (
        !force &&
        cam.lastLayoutW &&
        Math.abs(vw - cam.lastLayoutW) < 20 &&
        Math.abs(vh - cam.lastLayoutH) < 20
      ) {
        return;
      }
      cam.lastLayoutW = vw;
      cam.lastLayoutH = vh;

      const hr = vw <= 380 ? 0.39 : vw <= 640 ? 0.43 : 0.46;
      const wr = vw <= 380 ? 0.48 : vw <= 640 ? 0.52 : 0.54;
      const floor = vw <= 380 ? 112 : vw <= 640 ? 128 : 165;
      const R = Math.max(floor, Math.min(430, vh * hr, vw * wr));
      cam.R = R;

      const scale = vw <= 380 ? 0.46 : vw <= 640 ? 0.48 : 0.49;
      const cw = Math.round(Math.max(82, R * scale));
      archiveEl.style.setProperty('--bh-cw', `${cw}px`);

      const persp = vw <= 380 ? 640 : vw <= 640 ? 780 : vw <= 900 ? 940 : 1150;
      cam.persp = persp;
      archiveEl.style.setProperty('--bh-persp', `${persp}px`);

      for (let i = 0; i < sphereSlots.length; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;
        const s = sphereSlots[i];
        cardEl.style.transform = `translate3d(${(s.ux * R).toFixed(2)}px,${(s.uy * R).toFixed(2)}px,${(s.uz * R).toFixed(2)}px) rotateY(${s.lon.toFixed(2)}deg) rotateX(${s.lat.toFixed(2)}deg)`;
      }
    },
    [sphereSlots]
  );

  // Lock page scroll while eye intro is active
  useEffect(() => {
    if (showIntro) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [showIntro]);

  // Initial layout & resize listeners
  useEffect(() => {
    layoutSphere(true);
    let orientTimer = 0;

    const onResize = () => layoutSphere(false);
    const onOrient = () => {
      window.clearTimeout(orientTimer);
      orientTimer = window.setTimeout(() => layoutSphere(true), 220);
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onOrient, { passive: true });
    return () => {
      window.clearTimeout(orientTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrient);
    };
  }, [layoutSphere]);

  // Reveal transition out of the brown-eye intro into the cream 3D sphere
  const triggerReveal = useCallback(() => {
    const flow = introFlowRef.current;
    if (flow.revealStarted) return;
    flow.revealStarted = true;

    window.clearTimeout(flow.revealTimer);
    window.clearTimeout(flow.backstopTimer);
    hasPlayedIntroThisLoad = true;

    setIntroProgress(1);
    setIntroClosing(true);
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';

    layoutSphere(true);
    requestAnimationFrame(() => layoutSphere(true));

    window.setTimeout(() => {
      layoutSphere(true);
      setRevealed(true);
      setIntroGone(true);
      window.setTimeout(() => {
        setShowIntro(false);
      }, 550);
    }, 900);
  }, [layoutSphere]);

  // Preload project images + brown-eye macro image while keeping BEE HIVE visible on the eye
  useEffect(() => {
    const flow = introFlowRef.current;
    const uniqueImgs = Array.from(new Set(projects.map((p) => p.heroImage)));
    const allAssets = [EYE_MACRO_IMAGE, ...uniqueImgs];
    const total = allAssets.length;
    let done = 0;
    const birth = performance.now();

    const bump = (src: string, isProjectImg: boolean) => {
      if (isProjectImg) {
        setLoadedImgs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
      }
      done = Math.min(total, done + 1);
      if (!alreadyVisited) {
        setIntroProgress(done / total);
        if (done >= total && !flow.revealStarted) {
          // Hold long enough to dive into the brown iris and expand the pupil with BEE HIVE centered
          const elapsed = performance.now() - birth;
          const wait = Math.max(0, 3150 - elapsed);
          window.clearTimeout(flow.revealTimer);
          flow.revealTimer = window.setTimeout(triggerReveal, wait);
        }
      }
    };

    allAssets.forEach((src, idx) => {
      const img = new Image();
      const isProjectImg = idx > 0;
      img.onload = () => bump(src, isProjectImg);
      img.onerror = () => bump(src, isProjectImg);
      img.src = src;
      if (img.complete) bump(src, isProjectImg);
    });

    if (alreadyVisited) return;

    flow.backstopTimer = window.setTimeout(triggerReveal, 6000);

    return () => {
      window.clearTimeout(flow.revealTimer);
      window.clearTimeout(flow.backstopTimer);
    };
  }, [projects, alreadyVisited, triggerReveal]);

  // 60fps Fibonacci Sphere Camera & Headline Counter-Rotation Loop
  useEffect(() => {
    let rafId = 0;
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const startTime = performance.now();

    const tick = (now: number) => {
      const cam = camRef.current;
      const worldEl = worldRef.current;
      const headEl = headlineRef.current;
      const reduceMotion = reducedMotionQuery.matches;

      if (!cam.dragging && !litOpenRef.current && !gridViewRef.current) {
        if (!reduceMotion && !cam.hovering) {
          cam.spin += 0.045;
        }
        cam.dragX += cam.velX;
        const nextY = cam.dragY + cam.velY;
        const totalPitch = cam.tilt + nextY;
        if (totalPitch > cam.pitchLimit) cam.dragY = cam.pitchLimit - cam.tilt;
        else if (totalPitch < -cam.pitchLimit) cam.dragY = -cam.pitchLimit - cam.tilt;
        else cam.dragY = nextY;

        cam.velX *= 0.94;
        cam.velY *= 0.94;
        if (Math.abs(cam.velX) < 0.002) cam.velX = 0;
        if (Math.abs(cam.velY) < 0.002) cam.velY = 0;
      }

      const maxScroll = Math.max(1, window.innerHeight * 0.22);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      const nextDeep = p > 0.35 && !litOpenRef.current && !gridViewRef.current;
      if (nextDeep !== cam.deepFlag) {
        cam.deepFlag = nextDeep;
        setIsDeep(nextDeep);
      }

      const camZTarget = p * Math.min(64, cam.R * 0.14);
      cam.camZ += (camZTarget - cam.camZ) * 0.085;

      const sway = reduceMotion ? 0 : Math.sin((now - startTime) * 0.0005) * 1.4;
      const sx = cam.tilt + cam.dragY + sway;
      const sy = cam.spin + cam.dragX;

      if (worldEl) {
        worldEl.style.transform = `translateZ(${cam.camZ.toFixed(2)}px) rotateY(${sy.toFixed(3)}deg) rotateX(${sx.toFixed(3)}deg)`;
      }

      if (headEl) {
        headEl.style.transform = `rotateX(${(-sx).toFixed(3)}deg) rotateY(${(-sy).toFixed(3)}deg) translateZ(${(cam.R * 0.62).toFixed(2)}px)`;
        const headOp = Math.max(0, 1 - p * 0.65).toFixed(3);
        if (headOp !== cam.lastHeadlineOp) {
          cam.lastHeadlineOp = headOp;
          headEl.style.opacity = headOp;
        }
      }

      const radX = (sx * Math.PI) / 180;
      const radY = (sy * Math.PI) / 180;
      const cosX = Math.cos(radX);
      const sinX = Math.sin(radX);
      const cosY = Math.cos(radY);
      const sinY = Math.sin(radY);
      const shade = 1 - Math.min(1, p * 1.4);
      const near = cam.persp * 0.66;

      for (let i = 0; i < sphereSlots.length; i++) {
        const s = sphereSlots[i];
        const cardEl = cardRefs.current[i];
        const figEl = cardFigRefs.current[i];
        if (!cardEl || !figEl) continue;

        const z1 = s.uy * sinX + s.uz * cosX;
        let zf = -s.ux * sinY + z1 * cosY;
        if (zf < -1) zf = -1;
        else if (zf > 1) zf = 1;

        const base = 0.22 + 0.78 * Math.pow((zf + 1) * 0.5, 0.88);
        let dim = shade * (1 - base) * 0.72;
        const absZ = zf * cam.R + cam.camZ;
        let fade = absZ > near ? Math.max(0, 1 - (absZ - near) / 190) : 1;

        if (cam.focusedSlot >= 0) {
          dim = Math.min(0.82, dim + 0.58);
          if (i === cam.focusedSlot) fade = 0;
        }

        const opStr = fade.toFixed(3);
        const dimStr = dim.toFixed(3);

        if (opStr !== cam.lastOps[i]) {
          cam.lastOps[i] = opStr;
          cardEl.style.opacity = opStr;
        }
        if (dimStr !== cam.lastDims[i]) {
          cam.lastDims[i] = dimStr;
          figEl.style.setProperty('--d', dimStr);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sphereSlots]);

  // FLIP Open & Close Lightbox
  const openLightbox = useCallback(
    (project: ProjectItem, slotIndex: number, sourceEl: HTMLElement | null, fromGrid: boolean) => {
      window.clearTimeout(closeResetTimerRef.current);
      camRef.current.focusedSlot = fromGrid ? -1 : slotIndex;
      setActiveLit({ project, slotIndex, fromGrid });
      setLitVisible(true);

      requestAnimationFrame(() => {
        const plateEl = litPlateRef.current;
        if (!plateEl || !sourceEl) return;
        const cardRect = sourceEl.getBoundingClientRect();
        const plateRect = plateEl.getBoundingClientRect();
        if (cardRect.width > 0 && plateRect.width > 0) {
          const dx = cardRect.left + cardRect.width / 2 - (plateRect.left + plateRect.width / 2);
          const dy = cardRect.top + cardRect.height / 2 - (plateRect.top + plateRect.height / 2);
          const s = Math.max(0.04, cardRect.width / plateRect.width);

          plateEl.style.transition = 'none';
          plateEl.style.transform = `translate(${dx}px,${dy}px) scale(${s})`;
          plateEl.style.opacity = '0';
          void plateEl.offsetWidth;
          plateEl.style.transition = '';
          plateEl.style.transform = '';
          plateEl.style.opacity = '';
        }
      });
    },
    []
  );

  const closeLightbox = useCallback(() => {
    if (!activeLit) return;
    const { project, slotIndex, fromGrid } = activeLit;
    camRef.current.focusedSlot = -1;

    const targetEl = fromGrid
      ? gridFigRefs.current[projects.findIndex((p) => p.id === project.id)]
      : cardRefs.current[slotIndex];
    const plateEl = litPlateRef.current;

    setLitVisible(false);

    if (plateEl && targetEl) {
      const plateRect = plateEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      if (targetRect.width > 0 && plateRect.width > 0) {
        const dx = targetRect.left + targetRect.width / 2 - (plateRect.left + plateRect.width / 2);
        const dy = targetRect.top + targetRect.height / 2 - (plateRect.top + plateRect.height / 2);
        const s = Math.max(0.04, targetRect.width / plateRect.width);
        plateEl.style.transform = `translate(${dx}px,${dy}px) scale(${s})`;
        plateEl.style.opacity = '0';
      }
    }

    window.clearTimeout(closeResetTimerRef.current);
    closeResetTimerRef.current = window.setTimeout(() => {
      setActiveLit(null);
      if (plateEl) {
        plateEl.style.transition = 'none';
        plateEl.style.transform = '';
        plateEl.style.opacity = '';
        void plateEl.offsetWidth;
        plateEl.style.transition = '';
      }
    }, 520);
  }, [activeLit, projects]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showIntro && !introFlowRef.current.revealStarted) {
          triggerReveal();
        } else if (litVisible) {
          closeLightbox();
        } else if (gridView) {
          setGridView(false);
        }
        return;
      }
      if (!litVisible && !gridView && !showIntro) {
        if (e.key === 'ArrowLeft') {
          camRef.current.velX -= 1.4;
        } else if (e.key === 'ArrowRight') {
          camRef.current.velX += 1.4;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [litVisible, gridView, showIntro, closeLightbox, triggerReveal]);

  // Drag-to-rotate pointer handlers on #stage
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (litVisible || gridView || showIntro) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const cam = camRef.current;
    const cardTarget = (e.target as HTMLElement).closest?.('[data-slot]') as HTMLElement | null;
    cam.downSlot = cardTarget ? parseInt(cardTarget.dataset.slot || '-1', 10) : -1;
    cam.downX = e.clientX;
    cam.downY = e.clientY;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.movedDist = 0;
    cam.activePointerId = e.pointerId;

    if (e.pointerType === 'touch') {
      cam.touchPending = true;
      cam.dragging = false;
    } else {
      cam.touchPending = false;
      cam.dragging = true;
      cam.velX = 0;
      cam.velY = 0;
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const cam = camRef.current;
    if (e.pointerId !== cam.activePointerId) return;

    if (cam.touchPending) {
      const tdx = e.clientX - cam.downX;
      const tdy = e.clientY - cam.downY;
      if (Math.hypot(tdx, tdy) > 10) {
        if (Math.abs(tdy) > Math.abs(tdx) * 1.15) {
          cam.touchPending = false;
          cam.dragging = false;
          cam.activePointerId = null;
          cam.downSlot = -1;
          return;
        }
        cam.touchPending = false;
        cam.dragging = true;
        cam.velX = 0;
        cam.velY = 0;
        cam.lastX = e.clientX;
        cam.lastY = e.clientY;
        try {
          stageRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }
      return;
    }

    if (!cam.dragging) return;
    const dx = e.clientX - cam.lastX;
    const dy = e.clientY - cam.lastY;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;

    cam.dragX += dx * 0.13;
    const nextY = cam.dragY - dy * 0.13;
    const total = cam.tilt + nextY;
    if (total > cam.pitchLimit) cam.dragY = cam.pitchLimit - cam.tilt;
    else if (total < -cam.pitchLimit) cam.dragY = -cam.pitchLimit - cam.tilt;
    else cam.dragY = nextY;

    cam.velX = dx * 0.13;
    cam.velY = -dy * 0.13;
    cam.movedDist = Math.max(cam.movedDist, Math.hypot(e.clientX - cam.downX, e.clientY - cam.downY));
  };

  const endPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const cam = camRef.current;
    if (e.pointerId !== cam.activePointerId) return;

    const wasClick = e.type === 'pointerup';
    const isCoarse = window.matchMedia('(pointer:coarse)').matches;
    const slop = isCoarse ? 14 : 6;
    const clickedSlot = cam.downSlot;
    const dist = Math.max(cam.movedDist, Math.hypot(e.clientX - cam.downX, e.clientY - cam.downY));

    if (cam.dragging) {
      try {
        if (stageRef.current?.hasPointerCapture?.(e.pointerId)) {
          stageRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }

    cam.dragging = false;
    cam.touchPending = false;
    cam.activePointerId = null;
    cam.downSlot = -1;

    if (wasClick && dist <= slop && clickedSlot >= 0 && sphereSlots[clickedSlot]) {
      const slot = sphereSlots[clickedSlot];
      openLightbox(slot.project, clickedSlot, cardRefs.current[clickedSlot], false);
    }
  };

  return (
    <section
      aria-label="BEE HIVE Interactive Project Archive"
      className="relative h-[120vh] border-b border-[#F3E6D8]/12 bg-[#1F140E]"
    >
      {/* Opening Brown-Eye Sequence with Persistent BEE HIVE Branding (#intro) */}
      {showIntro && (
        <div
          className={`bh-intro ${introClosing ? 'is-closing' : ''} ${
            introGone ? 'is-gone' : ''
          }`}
        >
          <div className="bh-eye-frame">
            <img
              src={EYE_MACRO_IMAGE}
              alt="Macro portrait of a dark brown eye expanding behind BEE HIVE Studio"
              className="bh-eye-img"
            />
            <div className="bh-eye-iris-fibers" aria-hidden="true" />
            <div className="bh-eye-pupil" aria-hidden="true" />
            <div className="bh-eye-vignette" aria-hidden="true" />
          </div>

          {/* BEE HIVE remains centered and visible on the eye until reveal */}
          <div className="bh-intro-brand">
            <div className="bh-splash-mark">{studioConfig.name}</div>
            <div className="bh-splash-bar">
              <s style={{ transform: `scaleX(${introProgress.toFixed(4)})` }} />
            </div>
            <div className="bh-splash-tag">Independent Digital Studio · 2026</div>
          </div>

          <div className="bh-intro-veil" />
          <button type="button" onClick={triggerReveal} className="bh-intro-skip">
            Skip
          </button>
        </div>
      )}

      {/* Sticky 100dvh Viewport Container */}
      <div
        ref={archiveRef}
        className={`bh-archive sticky top-16 sm:top-[72px] h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-72px)] overflow-hidden ${
          revealed ? 'is-revealed' : ''
        } ${gridView ? 'is-grid' : ''} ${isDeep ? 'is-deep' : ''} ${litVisible ? 'is-lit' : ''}`}
      >
        {/* 3D Fibonacci Sphere Stage */}
        <div
          ref={stageRef}
          className="bh-stage"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
        >
          <div ref={worldRef} className="bh-world">
            <div className="bh-orb">
              {sphereSlots.map((slot, i) => (
                <div
                  key={`${slot.project.id}-${i}`}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  data-slot={i}
                  onMouseEnter={() => {
                    camRef.current.hovering = true;
                  }}
                  onMouseLeave={() => {
                    camRef.current.hovering = false;
                  }}
                  className="bh-card"
                >
                  <figure
                    ref={(el) => {
                      cardFigRefs.current[i] = el;
                    }}
                  >
                    <img
                      src={slot.project.heroImage}
                      alt={slot.project.heroImageAlt}
                      referrerPolicy="no-referrer"
                      className={loadedImgs[slot.project.heroImage] ? 'is-in' : ''}
                      onLoad={() =>
                        setLoadedImgs((prev) =>
                          prev[slot.project.heroImage]
                            ? prev
                            : { ...prev, [slot.project.heroImage]: true }
                        )
                      }
                    />
                    <span className="bh-card-tag">
                      <span className="bh-card-tag-title">{slot.project.title}</span>
                      <span className="bh-card-tag-index">{slot.project.index}</span>
                    </span>
                  </figure>
                </div>
              ))}
            </div>

            <h1 ref={headlineRef} className="bh-headline">
              <span className="bh-headline-inner">
                {HEADLINE_WORDS.map((word, idx) => (
                  <span key={word.text}>
                    <span
                      style={{ '--i': idx } as React.CSSProperties}
                      className={`bh-headline-word ${
                        word.italic ? 'italic text-[#C68642]' : ''
                      }`}
                    >
                      {word.text}
                    </span>
                    {idx < HEADLINE_WORDS.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
            </h1>
          </div>
        </div>

        {/* Soft Vignette */}
        <div className="bh-vig" />

        {/* Flat Grid Toggle Overlay */}
        <div className="bh-grid-panel" aria-hidden={!gridView}>
          <div className="max-w-[1360px] mx-auto mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#F3E6D8]/12 pb-4">
            <div>
              <p className="font-index text-[11px] uppercase tracking-[0.14em] text-[#C68642]">
                Archive Index · 01 — {String(projects.length).padStart(2, '0')}
              </p>
              <h2 className="font-editorial text-3xl text-[#F3E6D8]">
                Selected Works & Active Builds
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGridView(false)}
                className="px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] border border-[#F3E6D8]/25 text-[#F3E6D8] hover:bg-[#2A1C13] transition-colors cursor-pointer"
              >
                Back to 3D Sphere
              </button>
              <Link
                to="/work"
                className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors"
              >
                Full Work Page
              </Link>
            </div>
          </div>

          <div className="bh-grid-rows">
            {projects.map((project, idx) => (
              <figure
                key={project.id}
                ref={(el) => {
                  gridFigRefs.current[idx] = el;
                }}
                onClick={() =>
                  openLightbox(project, idx, gridFigRefs.current[idx], true)
                }
                className="bh-grid-fig"
              >
                <img
                  src={project.heroImage}
                  alt={project.heroImageAlt}
                  referrerPolicy="no-referrer"
                />
                <figcaption>
                  <span>{project.title}</span>
                  <span className="font-index text-[11px] uppercase tracking-[0.08em] text-[#F3E6D8]/85">
                    {project.statusLabel}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Bottom-Left Studio Principal Card */}
        <div className="bh-bio bh-chrome">
          <div className="bh-bio-who">
            <div className="bh-monogram" aria-hidden="true">
              AB
            </div>
            <div>
              <b>{studioConfig.principalName}</b>
              <span className="bh-bio-role">{studioConfig.name} · Nigeria / Worldwide</span>
            </div>
          </div>
          <p>{studioConfig.audienceLine}</p>
          <div className="bh-bio-actions">
            <Link
              to="/book"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors whitespace-nowrap"
            >
              <span>Book a Build</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <a
              href={studioConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.08em] border border-[#F3E6D8]/25 bg-[#2A1C13]/90 text-[#F3E6D8] hover:bg-[#382519] transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-3 h-3" aria-hidden="true" />
              <span>Book a Call</span>
            </a>
          </div>
        </div>

        {/* Bottom-Center Drag Cue */}
        <div className="bh-chrome bh-cue">
          <s />
          <span>Drag to rotate · Click any frame</span>
        </div>

        {/* Top-Right Colophon & Grid Toggle Button */}
        <div className="bh-colophon bh-chrome">
          <div className="bh-colophon-text text-right space-y-0.5">
            <span className="font-index text-[11px] text-[#F3E6D8] block">From ₦100,000</span>
            <button
              type="button"
              onClick={onExploreWork}
              className="inline-flex items-center gap-1 text-[11px] text-[#C9B19B] hover:text-[#F3E6D8] transition-colors cursor-pointer"
            >
              <span>Scroll for prices & details</span>
              <ArrowDown className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setGridView((prev) => !prev)}
            aria-label={gridView ? 'Return to 3D sphere archive' : 'Switch to flat archive grid'}
            title={gridView ? '3D Sphere View' : 'Flat Archive Grid'}
            className="bh-gridbtn"
          >
            <b />
            <b />
            <b />
            <b />
          </button>
        </div>
      </div>

      {/* FLIP Lightbox Modal */}
      {activeLit && (
        <div
          className={`bh-lit ${litVisible ? 'is-open' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-hidden={!litVisible}
          aria-label={activeLit.project.title}
        >
          <div className="bh-lit-scrim" onClick={closeLightbox} />
          <div ref={litPlateRef} className="bh-lit-plate">
            <div className="bh-lit-shot">
              <img
                src={activeLit.project.heroImage}
                alt={activeLit.project.heroImageAlt}
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                data-close
                onClick={closeLightbox}
                className="bh-lit-close"
              >
                Close
              </button>
            </div>

            <div className="bh-lit-meta">
              <div>
                <p className="font-index text-[11px] uppercase tracking-[0.12em] text-[#C68642] mb-1">
                  {activeLit.project.index} · {activeLit.project.statusLabel}
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl text-[#F3E6D8] leading-[1.06]">
                  {activeLit.project.title}
                </h2>
                <p className="text-xs text-[#C9B19B] mt-1.5">
                  {activeLit.project.locationOrDomain} · {activeLit.project.year}
                </p>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-[#F3E6D8]/85 leading-relaxed">
                  {activeLit.project.overview}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={`/work/${activeLit.project.slug}`}
                    onClick={closeLightbox}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors whitespace-nowrap"
                  >
                    <span>Full Case Study</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>

                  {activeLit.project.liveUrl && (
                    <a
                      href={activeLit.project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] border border-[#F3E6D8]/25 bg-[#2A1C13] text-[#F3E6D8] hover:bg-[#382519] transition-colors whitespace-nowrap"
                    >
                      <span>Visit Live Site</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}

                  <Link
                    to="/book"
                    onClick={closeLightbox}
                    className="text-xs font-index uppercase tracking-[0.08em] text-[#C68642] hover:text-[#F3E6D8] underline underline-offset-4 whitespace-nowrap"
                  >
                    Book Similar Build
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
