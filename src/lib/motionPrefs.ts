/**
 * Lightweight runtime device & reduced-motion checks with zero external imports.
 * Kept separate from `gsap.ts` and `lenis.ts` so entry components can bail out
 * on touch/reduced-motion devices without downloading `vendor-motion`.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isTouchCoarseDevice(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(hover: none)').matches
  );
}
