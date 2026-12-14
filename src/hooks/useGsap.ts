import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';

/**
 * Runs GSAP code inside a `gsap.context()` scoped to the returned ref.
 * The context is reverted on unmount, which kills every tween/ScrollTrigger
 * created inside it — no memory leaks, StrictMode-safe.
 */
export function useGsapContext<T extends HTMLElement = HTMLDivElement>(
  setup: (ctx: gsap.Context, scope: T) => void,
  deps: unknown[] = []
) {
  const scope = useRef<T>(null);

  useLayoutEffect(() => {
    if (!scope.current) return;
    const ctx = gsap.context((self) => setup(self, scope.current as T), scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scope;
}
