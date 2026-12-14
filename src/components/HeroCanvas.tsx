import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/gsap';
import { useTheme } from '../context/ThemeContext';

const Canvas = lazy(() =>
  import('@react-three/fiber').then((m) => ({ default: m.Canvas }))
);
const NextLoopCoreScene = lazy(() =>
  import('../three/NextLoopCoreScene').then((m) => ({ default: m.NextLoopCoreScene }))
);

function canRenderWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

const StaticOrbitalFallback = () => (
  <div className="w-full h-full flex items-center justify-center relative select-none" aria-hidden>
    <svg viewBox="0 0 420 420" className="w-[82%] max-w-[380px] h-auto opacity-95">
      <defs>
        <linearGradient id="nl-steel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#2563eb" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#475569" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <ellipse
        cx="210"
        cy="210"
        rx="172"
        ry="72"
        transform="rotate(-24 210 210)"
        fill="none"
        stroke="#2563eb"
        strokeOpacity="0.75"
        strokeWidth="1.5"
      />
      <ellipse
        cx="210"
        cy="210"
        rx="150"
        ry="62"
        transform="rotate(28 210 210)"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="1.2"
        strokeDasharray="6 6"
      />
      <circle
        cx="210"
        cy="210"
        r="76"
        fill="none"
        stroke="url(#nl-steel)"
        strokeWidth="16"
        strokeOpacity="0.6"
      />
      <circle cx="210" cy="210" r="46" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeOpacity="0.65" />
      <circle cx="352" cy="144" r="4" fill="#2563eb" />
      <circle cx="72" cy="268" r="3.5" fill="currentColor" fillOpacity="0.5" />
    </svg>
  </div>
);

/**
 * Draggable, viewport-aware 3D hero stage.
 * - Supports click-and-drag rotation with smooth inertia on desktop.
 * - Defers past first paint via requestIdleCallback.
 * - Pauses rendering when scrolled offscreen or tab is hidden.
 * - Falls back cleanly on mobile (< 768px), reduced-motion, or non-WebGL browsers.
 */
export const HeroCanvas = () => {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [canMount3D, setCanMount3D] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const reduced = useRef(prefersReducedMotion());

  const dragDeltaRef = useRef({ vx: 0, vy: 0, rotX: 0, rotY: 0 });
  const lastPointer = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const isSmall = window.matchMedia('(max-width: 767px)').matches;
    const lowCores =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 2;

    if (isSmall || lowCores || reduced.current || !canRenderWebGL()) {
      return;
    }

    const start = () => setCanMount3D(true);
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const handle = hasIdle
      ? window.requestIdleCallback(start, { timeout: 300 })
      : window.setTimeout(start, 120);

    return () => {
      if (hasIdle) {
        window.cancelIdleCallback(handle);
      } else {
        window.clearTimeout(handle);
      }
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => {
      if (!lastPointer.current) return;
      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };
      dragDeltaRef.current.vx = dx * 0.008;
      dragDeltaRef.current.vy = dy * 0.008;
    };
    const onUp = () => {
      setIsDragging(false);
      lastPointer.current = null;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isDragging]);

  const isRunning = canMount3D && inView && tabVisible && !reduced.current;

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        if (!canMount3D) return;
        setIsDragging(true);
        lastPointer.current = { x: e.clientX, y: e.clientY };
      }}
      className={`relative w-full h-[280px] sm:h-[380px] lg:h-[460px] select-none ${
        canMount3D ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
      }`}
    >
      {!canMount3D ? (
        <StaticOrbitalFallback />
      ) : (
        <Suspense fallback={<StaticOrbitalFallback />}>
          <Canvas
            camera={{ position: [0, 0, 5.15], fov: 40 }}
            dpr={[1, 1.5]}
            frameloop={isRunning ? 'always' : 'never'}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              stencil: false,
              toneMappingExposure: 1.08,
            }}
            style={{ background: 'transparent' }}
          >
            <NextLoopCoreScene
              theme={theme}
              reducedMotion={reduced.current}
              dragDeltaRef={dragDeltaRef}
            />
          </Canvas>
        </Suspense>
      )}
    </div>
  );
};
