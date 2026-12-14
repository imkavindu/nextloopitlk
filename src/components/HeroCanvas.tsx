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
    <svg viewBox="0 0 420 420" className="w-[82%] max-w-[380px] h-auto opacity-90">
      <defs>
        <linearGradient id="nl-ring-blue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id="nl-core-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.22" />
          <stop offset="65%" stopColor="#7c3aed" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="210" cy="210" r="170" fill="url(#nl-core-glow)" />
      <ellipse
        cx="210"
        cy="210"
        rx="168"
        ry="74"
        transform="rotate(-24 210 210)"
        fill="none"
        stroke="url(#nl-ring-blue)"
        strokeWidth="1.5"
      />
      <ellipse
        cx="210"
        cy="210"
        rx="148"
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
        r="76"
        fill="none"
        stroke="url(#nl-ring-blue)"
        strokeWidth="14"
        strokeOpacity="0.35"
      />
      <circle cx="210" cy="210" r="46" fill="none" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.6" />
      <circle cx="348" cy="145" r="4" fill="#3b82f6" />
      <circle cx="76" cy="268" r="3.5" fill="#8b5cf6" />
      <circle cx="290" cy="312" r="3" fill="#60a5fa" />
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
    const lowCores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;

    if (isSmall || lowCores || reduced.current || !canRenderWebGL()) {
      return;
    }

    const start = () => setCanMount3D(true);
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const handle = hasIdle
      ? window.requestIdleCallback(start, { timeout: 900 })
      : window.setTimeout(start, 250);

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
    <div ref={containerRef} className="relative w-full h-[320px] sm:h-[400px] lg:h-[500px]">
      {!canMount3D ? (
        <StaticOrbitalFallback />
      ) : (
        <Suspense fallback={<StaticOrbitalFallback />}>
          <Canvas
            camera={{ position: [0, 0, 5.4], fov: 42 }}
            dpr={[1, 1.5]}
            frameloop={isRunning ? 'always' : 'never'}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              stencil: false,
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
