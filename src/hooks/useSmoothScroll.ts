import { useEffect } from 'react';
import { initSmoothScroll, getLenis } from '../lib/lenis';
import { ScrollTrigger } from '../lib/gsap';

/**
 * Mounts Lenis once for the whole app and tears it down when the tree unmounts.
 * Debounces ResizeObserver updates so form/accordion/chat state changes do not
 * trigger synchronous layout thrashing.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const destroy = initSmoothScroll();

    const refresh = () => {
      getLenis()?.resize();
      ScrollTrigger.refresh();
    };

    let debounceTimer: number | undefined;
    const scheduleRefresh = () => {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(refresh, 160);
    };

    const t1 = window.setTimeout(refresh, 300);
    const t2 = window.setTimeout(refresh, 1000);

    window.addEventListener('load', scheduleRefresh);
    void document.fonts?.ready.then(scheduleRefresh);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleRefresh);
      resizeObserver.observe(document.body);
    }

    window.addEventListener('resize', scheduleRefresh);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(debounceTimer);
      window.removeEventListener('load', scheduleRefresh);
      window.removeEventListener('resize', scheduleRefresh);
      resizeObserver?.disconnect();
      destroy();
    };
  }, []);
}
