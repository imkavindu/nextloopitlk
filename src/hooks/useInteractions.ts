import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motionPrefs';
import { isTouchOnlyDevice } from '../lib/pointer';

export interface PointerSurfaceOptions {
  /** Max 3D tilt angle in degrees (set 0 to disable tilt while keeping spotlight + border glow). */
  tilt?: number;
  /** Hover scale multiplier (e.g. 1.005). */
  scale?: number;
}

/**
 * Tracks relative pointer coordinates via requestAnimationFrame and updates
 * `--mx` / `--my` CSS custom properties without causing React re-renders.
 * Automatically disabled on touch-only devices, active touch pointers, and
 * under prefers-reduced-motion.
 */
export function usePointerSurface<T extends HTMLElement = HTMLDivElement>(
  options: PointerSurfaceOptions = {}
) {
  const { tilt = 2, scale = 1.005 } = options;
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || isTouchOnlyDevice()) return;

    let frameId = 0;
    let lastClientX = 0;
    let lastClientY = 0;

    let cancelled = false;
    let revert: (() => void) | undefined;

    const rafId = window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        if (cancelled) return;
        void import('../lib/gsap').then(({ gsap }) => {
          if (cancelled) return;
          const ctx = gsap.context(() => {
      const setRotX =
        tilt > 0 ? gsap.quickTo(el, 'rotationX', { duration: 0.48, ease: 'power3.out' }) : null;
      const setRotY =
        tilt > 0 ? gsap.quickTo(el, 'rotationY', { duration: 0.48, ease: 'power3.out' }) : null;

      if (tilt > 0) {
        gsap.set(el, { transformPerspective: 1000, transformStyle: 'preserve-3d' });
      }

      const applyCoords = () => {
        frameId = 0;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = lastClientX - rect.left;
        const y = lastClientY - rect.top;
        el.style.setProperty('--mx', `${x.toFixed(1)}px`);
        el.style.setProperty('--my', `${y.toFixed(1)}px`);

        if (setRotX && setRotY) {
          const nx = x / rect.width - 0.5;
          const ny = y / rect.height - 0.5;
          setRotY(nx * tilt * 2);
          setRotX(-ny * tilt * 2);
        }
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        el.dataset.pointerActive = 'true';
        if (!frameId) {
          frameId = window.requestAnimationFrame(applyCoords);
        }
      };

      const onEnter = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        el.dataset.pointerActive = 'true';
        if (!frameId) {
          frameId = window.requestAnimationFrame(applyCoords);
        }
        if (scale !== 1) {
          gsap.to(el, { scale, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
        }
      };

      const onLeave = () => {
        el.dataset.pointerActive = 'false';
        if (frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
        if (tilt > 0 || scale !== 1) {
          gsap.to(el, {
            scale: 1,
            rotationX: 0,
            rotationY: 0,
            duration: 0.55,
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
      };

      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerenter', onEnter, { passive: true });
      el.addEventListener('pointerleave', onLeave, { passive: true });

      return () => {
        if (frameId) window.cancelAnimationFrame(frameId);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointerleave', onLeave);
      };
    }, el);
          revert = () => ctx.revert();
        });
      }, 150);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      revert?.();
    };
  }, [tilt, scale]);

  return ref;
}

/**
 * Magnetic hover — the element eases toward the pointer, then springs back.
 * Disabled on touch-only devices, touch input, and under prefers-reduced-motion.
 */
export function useMagnetic<T extends HTMLElement = HTMLAnchorElement>(strength = 0.24) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || isTouchOnlyDevice()) return;

    let cancelled = false;
    let revert: (() => void) | undefined;
    const rafId = window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        if (cancelled) return;
        void import('../lib/gsap').then(({ gsap }) => {
          if (cancelled) return;
          const ctx = gsap.context(() => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      };

      const onLeave = () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: 'elastic.out(1, 0.45)',
          overwrite: 'auto',
        });
      };

      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', onLeave, { passive: true });

      return () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      };
    }, el);
          revert = () => ctx.revert();
        });
      }, 150);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      revert?.();
    };
  }, [strength]);

  return ref;
}
