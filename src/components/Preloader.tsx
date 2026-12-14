import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/gsap';

const SESSION_KEY = 'nl-intro-shown';

/**
 * Short branded NextLoop system-init loading curtain (000 -> 100).
 * - Runs once per browser session on first visit so it never delays repeat navigation.
 * - Skips immediately when `prefers-reduced-motion: reduce` is active.
 * - Does not claim backend tests or deployments are executing.
 */
export const Preloader = () => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (prefersReducedMotion()) return false;
    try {
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;

    let frame = 0;
    const start = performance.now();
    const duration = 950; // Crisp < 1s sequence — never blocks access

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease-out cubic progression
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        try {
          sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // ignore storage errors
        }
        window.setTimeout(() => setVisible(false), 320);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible]);

  if (!visible) return null;

  const statusLabel =
    progress < 40
      ? 'INITIALIZING INTERFACE'
      : progress < 88
        ? 'LOADING VISUAL ASSETS'
        : 'SYSTEM READY';

  return (
    <div
      aria-live="polite"
      aria-label="Loading NextLoop IT"
      className={`fixed inset-0 z-[120] bg-[#0a0a0b] text-[#f4f4f2] flex flex-col justify-between p-6 sm:p-10 transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex items-center justify-between font-mono text-xs tracking-[0.16em] text-[#84868e]">
        <span>NEXTLOOP IT (PVT) LTD</span>
        <span>[ {statusLabel} ]</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-t border-white/10 pt-8">
        <div>
          <span className="font-display text-3xl sm:text-5xl font-bold tracking-tight uppercase">
            NEXTLOOP<span className="text-[#3b82f6]">.</span>
          </span>
        </div>
        <div className="font-mono text-5xl sm:text-7xl font-semibold tracking-tight tabular-nums text-[#f4f4f2]">
          {String(progress).padStart(3, '0')}
        </div>
      </div>

      <div className="w-full h-[2px] bg-white/10 overflow-hidden">
        <div
          className="h-full bg-[#3b82f6] transition-transform duration-75 origin-left"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>
    </div>
  );
};
