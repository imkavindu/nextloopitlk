import { useEffect } from 'react';
import { initSmoothScroll, getLenis, isTouchCoarseDevice } from '../lib/lenis';
import { ScrollTrigger } from '../lib/gsap';

/**
 * Mounts Lenis once for desktop fine-pointer devices and tears it down cleanly.
 * Touch-only mobile devices preserve native momentum scrolling without continuous
 * ticker overhead or aggressive ResizeObserver layout thrashing.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const destroy = initSmoothScroll();
    const touchDevice = isTouchCoarseDevice();

    const refresh = () => {
      getLenis()?.resize();
      ScrollTrigger.refresh();
    };

    let debounceTimer: number | undefined;
    const scheduleRefresh = () => {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(refresh, 180);
    };

    const t1 = !touchDevice ? window.setTimeout(refresh, 350) : undefined;
    window.addEventListener('load', scheduleRefresh);
    void document.fonts?.ready.then(scheduleRefresh);

    let resizeObserver: ResizeObserver | null = null;
    if (!touchDevice && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleRefresh);
      resizeObserver.observe(document.body);
    }

    window.addEventListener('resize', scheduleRefresh);

    return () => {
      if (t1 !== undefined) window.clearTimeout(t1);
      window.clearTimeout(debounceTimer);
      window.removeEventListener('load', scheduleRefresh);
      window.removeEventListener('resize', scheduleRefresh);
      resizeObserver?.disconnect();
      destroy();
    };
  }, []);
}
