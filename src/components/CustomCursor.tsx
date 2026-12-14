import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { isTouchOnlyDevice } from '../lib/pointer';

const INTERACTIVE = 'a, button, [role="button"], [data-cursor]';
const TEXT_INPUT = 'input, textarea, select';
const MEDIA_TARGET = '[data-cursor-media], [data-cursor="media"]';

type CursorState = 'default' | 'interactive' | 'media' | 'text';

/**
 * Two-part magnetic cursor restored and refined from NextLoop IT's original
 * interaction layer: a crisp 1:1 central dot and a smoothly interpolated follower
 * ring with context-sensitive states over buttons, links, inputs, and media.
 *
 * Disabled automatically on touch-only devices, active touch input on hybrid
 * laptops, and under prefers-reduced-motion.
 */
export const CustomCursor = () => {
  const layerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || isTouchOnlyDevice()) return;

    const layer = layerRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!layer || !dot || !ring || !label) return;

    layer.dataset.cursorState = 'default';

    const ctx = gsap.context(() => {
      const dotX = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3.out' });
      const dotY = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3.out' });
      const ringX = gsap.quickTo(ring, 'x', { duration: 0.36, ease: 'power3.out' });
      const ringY = gsap.quickTo(ring, 'y', { duration: 0.36, ease: 'power3.out' });

      let visible = false;
      let currentState: CursorState = 'default';
      let currentScale = 1;

      const applyState = (state: CursorState, labelText = '') => {
        currentState = state;
        layer.dataset.cursorState = state;
        label.textContent = labelText;

        if (state === 'interactive') {
          currentScale = labelText ? 2.3 : 1.8;
          gsap.to(ring, {
            scale: currentScale,
            opacity: visible ? 1 : 0,
            borderColor: 'rgba(7, 140, 229, 0.88)',
            backgroundColor: 'rgba(7, 140, 229, 0.12)',
            duration: 0.3,
            ease: 'power3.out',
            overwrite: 'auto',
          });
          gsap.to(dot, { scale: 0.35, opacity: visible ? 0.65 : 0, duration: 0.25, overwrite: 'auto' });
          gsap.to(label, { opacity: labelText ? 1 : 0, duration: 0.2 });
          return;
        }

        if (state === 'media') {
          currentScale = labelText ? 2.25 : 1.95;
          gsap.to(ring, {
            scale: currentScale,
            opacity: visible ? 1 : 0,
            borderColor: 'rgba(0, 182, 155, 0.86)',
            backgroundColor: 'rgba(0, 182, 155, 0.10)',
            duration: 0.32,
            ease: 'power3.out',
            overwrite: 'auto',
          });
          gsap.to(dot, { scale: 0.35, opacity: visible ? 0.7 : 0, duration: 0.25, overwrite: 'auto' });
          gsap.to(label, { opacity: labelText ? 1 : 0, duration: 0.2 });
          return;
        }

        if (state === 'text') {
          currentScale = 0.68;
          gsap.to(ring, {
            scale: currentScale,
            opacity: visible ? 0.45 : 0,
            borderColor: 'rgba(7, 140, 229, 0.65)',
            backgroundColor: 'rgba(7, 140, 229, 0.05)',
            duration: 0.25,
            ease: 'power3.out',
            overwrite: 'auto',
          });
          gsap.to(dot, { scale: 0.6, opacity: visible ? 0.25 : 0, duration: 0.2, overwrite: 'auto' });
          gsap.to(label, { opacity: 0, duration: 0.15 });
          return;
        }

        currentScale = 1;
        gsap.to(ring, {
          scale: 1,
          opacity: visible ? 1 : 0,
          borderColor: 'var(--cursor-ring-border)',
          backgroundColor: 'rgba(255, 255, 255, 0)',
          duration: 0.35,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(dot, { scale: 1, opacity: visible ? 1 : 0, duration: 0.25, overwrite: 'auto' });
        gsap.to(label, { opacity: 0, duration: 0.18 });
      };

      const resolveTargetState = (
        el: Element | null
      ): { state: CursorState; labelText: string } => {
        if (!el) return { state: 'default', labelText: '' };

        const interactiveMatch = el.closest(INTERACTIVE);
        if (interactiveMatch) {
          const text = interactiveMatch.getAttribute('data-cursor') ?? '';
          if (text === 'media') {
            return { state: 'media', labelText: '' };
          }
          return { state: 'interactive', labelText: text };
        }

        const inputMatch = el.closest(TEXT_INPUT);
        if (inputMatch) {
          return { state: 'text', labelText: '' };
        }

        const mediaMatch = el.closest(MEDIA_TARGET);
        if (mediaMatch) {
          const text = mediaMatch.getAttribute('data-cursor') ?? '';
          return { state: 'media', labelText: text === 'media' ? '' : text };
        }

        return { state: 'default', labelText: '' };
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        if (!visible) {
          visible = true;
          document.documentElement.classList.add('has-custom-cursor');
          gsap.to([dot, ring], { opacity: 1, duration: 0.25, overwrite: 'auto' });
        }
        dotX(e.clientX);
        dotY(e.clientY);
        ringX(e.clientX);
        ringY(e.clientY);
      };

      const onOver = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const next = resolveTargetState(e.target as Element | null);
        if (next.state !== currentState || next.labelText !== label.textContent) {
          applyState(next.state, next.labelText);
        }
      };

      const onOut = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const related = e.relatedTarget as Element | null;
        if (!related) {
          applyState('default', '');
          return;
        }
        const next = resolveTargetState(related);
        if (next.state !== currentState || next.labelText !== label.textContent) {
          applyState(next.state, next.labelText);
        }
      };

      const onLeaveWindow = () => {
        visible = false;
        gsap.to([dot, ring], { opacity: 0, duration: 0.22, overwrite: 'auto' });
      };

      const onDown = (e: PointerEvent) => {
        if (e.pointerType === 'touch') {
          visible = false;
          document.documentElement.classList.remove('has-custom-cursor');
          gsap.to([dot, ring], { opacity: 0, duration: 0.15, overwrite: 'auto' });
          return;
        }
        gsap.to(ring, {
          scale: Math.max(0.55, currentScale * 0.78),
          duration: 0.16,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const onUp = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        gsap.to(ring, {
          scale: currentScale,
          duration: 0.35,
          ease: 'elastic.out(1, 0.5)',
          overwrite: 'auto',
        });
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerover', onOver, { passive: true });
      document.addEventListener('pointerout', onOut, { passive: true });
      document.addEventListener('pointerdown', onDown, { passive: true });
      document.addEventListener('pointerup', onUp, { passive: true });
      document.addEventListener('pointerleave', onLeaveWindow);

      return () => {
        window.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerover', onOver);
        document.removeEventListener('pointerout', onOut);
        document.removeEventListener('pointerdown', onDown);
        document.removeEventListener('pointerup', onUp);
        document.removeEventListener('pointerleave', onLeaveWindow);
      };
    });

    return () => {
      ctx.revert();
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <div ref={layerRef} aria-hidden className="cursor-layer" data-cursor-state="default">
      <div ref={ringRef} className="cursor-ring">
        <span ref={labelRef} className="cursor-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
};
