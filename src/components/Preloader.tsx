import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/gsap';
import { isTouchCoarseDevice } from '../lib/lenis';
import { NextLoopLogo } from './NextLoopLogo';

const SESSION_KEY = 'nl-welcome-shown';

/**
 * Brief, refined NextLoopIT branded loading curtain.
 * Runs once per desktop session and skips automatically under prefers-reduced-motion
 * or touch-only mobile viewports so hero LCP renders immediately.
 */
export const Preloader = () => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (prefersReducedMotion() || isTouchCoarseDevice()) return false;
    try {
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const t1 = window.setTimeout(() => {
      setExiting(true);
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore
      }
    }, 380);
    const t2 = window.setTimeout(() => setVisible(false), 650);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Loading NextLoop IT"
      className={`fixed inset-0 z-[120] bg-[var(--bg-canvas)] flex flex-col items-center justify-center gap-5 transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <NextLoopLogo size="lg" />
      <div className="w-36 h-[3px] rounded-full bg-[var(--border-subtle)] overflow-hidden">
        <div className="h-full w-full bg-gradient-to-r from-[#078ce5] to-[#00b69b] animate-pulse" />
      </div>
    </div>
  );
};
