import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { isTouchCoarseDevice, prefersReducedMotion } from '../lib/motionPrefs';

export const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => setIsVisible(window.scrollY > 420);
    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (isTouchCoarseDevice() || prefersReducedMotion()) {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
          return;
        }
        void import('../lib/lenis').then(({ scrollTo }) => scrollTo(0));
      }}
      aria-label="Scroll back to top"
      className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-[70] w-11 h-11 rounded-full surface-card border border-[var(--border-strong)] flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-all duration-200"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
};
