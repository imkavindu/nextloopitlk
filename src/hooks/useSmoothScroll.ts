import { useEffect } from 'react';
import { isTouchCoarseDevice, prefersReducedMotion } from '../lib/motionPrefs';

/**
 * Defers Lenis & ScrollTrigger initialization until after initial paint so
 * `vendor-motion` never blocks first/largest contentful paint on mobile or
 * desktop. Touch-only devices keep native momentum scrolling cleanly.
 */
export function useSmoothScroll() {
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const start = () => {
      if (cancelled) return;
      if (isTouchCoarseDevice() || prefersReducedMotion()) return;

      void Promise.all([import('../lib/lenis'), import('../lib/gsap')]).then(
        ([lenisMod, gsapMod]) => {
          if (cancelled) return;
          const destroy = lenisMod.initSmoothScroll();
          const refresh = () => {
            lenisMod.getLenis()?.resize();
            gsapMod.ScrollTrigger.refresh();
          };

          let debounceTimer: number | undefined;
          const scheduleRefresh = () => {
            window.clearTimeout(debounceTimer);
            debounceTimer = window.setTimeout(refresh, 180);
          };

          const t1 = window.setTimeout(refresh, 350);
          window.addEventListener('load', scheduleRefresh);
          window.addEventListener('resize', scheduleRefresh);
          void document.fonts?.ready.then(scheduleRefresh);

          let resizeObserver: ResizeObserver | null = null;
          if (typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(scheduleRefresh);
            resizeObserver.observe(document.body);
          }

          cleanup = () => {
            window.clearTimeout(t1);
            window.clearTimeout(debounceTimer);
            window.removeEventListener('load', scheduleRefresh);
            window.removeEventListener('resize', scheduleRefresh);
            resizeObserver?.disconnect();
            destroy();
          };
        }
      );
    };

    const rafId = window.requestAnimationFrame(() => {
      window.setTimeout(start, 120);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      cleanup?.();
    };
  }, []);
}
