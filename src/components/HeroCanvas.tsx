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

/**
 * Architectural static fallback shown on small/low-power devices,
 * browsers without WebGL, reduced-motion users, and before idle hydration.
 */
const StaticOrbitalFallback = () => (
  <div className="w-full h-full flex items-center justify-center relative select-none" aria-hidden>
    <svg viewBox="0 0 420 420" className="w-[84%] max-w-[400px] h-auto opacity-95">
      <defs>
        <linearGradient id="nl-ring-blue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="nl-metal-loop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.65" />
        </linearGradient>
        <radialGradient id="nl-core-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
          <stop offset="65%" stopColor="#7c3aed" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="210" cy="210" r="176" fill="url(#nl-core-glow)" />
      <ellipse
        cx="210"
        cy="210"
        rx="172"
        ry="74"
        transform="rotate(-24 210 210)"
        fill="none"
        stroke="url(#nl-ring-blue)"
        strokeWidth="1.6"
      />
      <ellipse
        cx="210"
        cy="210"
        rx="152"
        ry="64"
        transform="rotate(28 210 210)"
        fill="none"
        stroke="url(#nl-ring-blue)"
        strokeWidth="1.2"
        strokeDasharray="6 6"
      />
      <circle
        cx="210"
        cy="210"
        r="78"
        fill="none"
        stroke="url(#nl-metal-loop)"
        strokeWidth="16"
        strokeOpacity="0.55"
      />
      <circle cx="210" cy="210" r="46" fill="none" stroke="#60a5fa" strokeWidth="2" strokeOpacity="0.65" />
      <circle cx="352" cy="144" r="4" fill="#3b82f6" />
      <circle cx="72" cy="268" r="3.5" fill="#8b5cf6" />
      <circle cx="292" cy="316" r="3" fill="#60a5fa" />
    </svg>
  </div>
);

/**
 * Lazy-loaded, viewport-aware 3D hero stage.
 * - Never blocks initial HTML/text paint (defers via requestIdleCallback).
 * - Pauses rendering when scrolled offscreen or when tab is hidden.
 * - Falls back cleanly on mobile (< 768px), reduced-motion, or non-WebGL devices.
 */
export const HeroCanvas = () => {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [canMount3D, setCanMount3D] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const reduced = useRef(prefersReducedMotion());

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

  const isRunning = canMount3D && inView && tabVisible && !reduced.current;

  return (
    <div ref={containerRef} className="relative w-full h-[300px] sm:h-[400px] lg:h-[520px]">
      {!canMount3D ? (
        <StaticOrbitalFallback />
      ) : (
        <Suspense fallback={<StaticOrbitalFallback />}>
          <Canvas
            camera={{ position: [0, 0, 5.25], fov: 40 }}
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
            <NextLoopCoreScene theme={theme} reducedMotion={reduced.current} />
          </Canvas>
        </Suspense>
      )}
    </div>
  );
};
