/**
 * Determines whether the current environment is touch-only (no hover or fine pointer).
 *
 * Unlike strict `(hover: hover) and (pointer: fine)` checks — which can report
 * `false` on some Linux compositors, headless browsers, and hybrid laptops —
 * this returns `true` only when the primary pointer is coarse with no hover
 * AND no fine pointer is available. Callers also filter out `pointerType === 'touch'`
 * at runtime so touch interactions remain clean on hybrid devices.
 */
export function isTouchOnlyDevice(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  const coarseNoHover = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const anyFine = window.matchMedia('(any-pointer: fine)').matches;
  return coarseNoHover && !anyFine;
}
