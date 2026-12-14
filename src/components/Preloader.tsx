import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/motionPrefs';

const SESSION_KEY = 'nl-welcome-shown';

/**
 * Non-blocking NextLoopIT top progress indicator.
 * Renders as a subtle hairline accent bar without covering hero content or
 * delaying First/Largest Contentful Paint.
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
    }, 320);
    const t2 = window.setTimeout(() => setVisible(false), 600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed top-0 left-0 right-0 z-[120] h-[2px] pointer-events-none transition-opacity duration-300 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="h-full w-full bg-gradient-to-r from-[#078ce5] via-[#00b69b] to-[#078ce5] animate-pulse" />
    </div>
  );
};
