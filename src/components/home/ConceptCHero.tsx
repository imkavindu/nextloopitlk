import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useMagnetic } from '../../hooks/useInteractions';
import { isTouchCoarseDevice, prefersReducedMotion } from '../../lib/motionPrefs';
import { COMPANY_INFO } from '../../data/corporate';
import { InteractiveSurface } from '../InteractiveSurface';

/**
 * Production Homepage Hero — Minimal Architectural Concept C:
 * - High-contrast editorial typography paired with generous architectural whitespace
 * - Bespoke Continuity Loop SVG diagram (Architect -> Engineer -> Evolve)
 * - Scroll-scrubbed stroke draw + smooth rotation transition into Company Introduction
 * - Magnetic CTA + pointer-responsive interactive diagram surface
 */
export const ConceptCHero = () => {
  const startCtaRef = useMagnetic<HTMLAnchorElement>(0.22);

  const scope = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = scope.current;
    if (!el || prefersReducedMotion() || isTouchCoarseDevice()) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    const rafId = window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        if (cancelled) return;
        void import('../../lib/gsap').then(({ gsap }) => {
          if (cancelled || !scope.current) return;
          const ctx = gsap.context(() => {
            const loopPath = el.querySelector<SVGPathElement>('[data-c-loop-path]');
            const svgGroup = el.querySelector('[data-c-svg-group]');

            if (loopPath) {
              const len = loopPath.getTotalLength();
              gsap.set(loopPath, { strokeDasharray: len, strokeDashoffset: len * 0.22 });
              gsap.to(loopPath, {
                strokeDashoffset: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: el,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: 0.7,
                },
              });
            }

            if (svgGroup) {
              gsap.to(svgGroup, {
                rotation: 16,
                scale: 0.95,
                transformOrigin: '50% 50%',
                ease: 'none',
                scrollTrigger: {
                  trigger: el,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: 0.7,
                },
              });
            }
          }, scope);
          revert = () => ctx.revert();
        });
      }, 150);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      revert?.();
    };
  }, []);

  return (
    <section
      ref={scope}
      className="relative bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-32 pb-20 sm:pt-40 sm:pb-24 lg:pt-44 lg:pb-28 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12"
    >
      <h1
        className="font-editorial font-semibold text-[2.45rem] sm:text-[4rem] lg:text-[5.25rem] leading-[0.98] tracking-[-0.04em] text-[var(--text-primary)] max-w-5xl"
      >
        Quietly engineered software for ambitious teams.
      </h1>

      <div className="border-t border-[var(--border-subtle)] mt-12 sm:mt-16 pt-12 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Narrative & Actions */}
        <div data-c-sub className="lg:col-span-5 space-y-8">
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-md">
            We design and build custom software, digital platforms, and AI-powered systems with
            structural precision and long-term reliability.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <Link
              ref={startCtaRef}
              to="/contact"
              data-cursor="CONSULT"
              className="btn-editorial-primary group px-6 py-3 rounded-lg text-sm font-semibold bg-[#078CE5] text-white hover:bg-[#0677c4] inline-flex items-center gap-2"
            >
              Start a project{' '}
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/company"
              data-cursor="COMPANY"
              className="group text-sm font-medium text-[var(--text-primary)] hover:text-[#078CE5] transition-colors inline-flex items-center gap-1"
            >
              Read about NextLoop IT{' '}
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="pt-6 text-xs text-[var(--text-muted)]">
            {COMPANY_INFO.legalName} · {COMPANY_INFO.country}
          </div>
        </div>

        {/* Right Bespoke Continuity Loop Architectural Line Drawing */}
        <div data-c-sub className="lg:col-span-7">
          <InteractiveSurface
            tilt={1.6}
            scale={1.004}
            accent="teal"
            cursorMedia
            className="w-full max-w-[660px] lg:ml-auto rounded-2xl border border-transparent hover:border-[var(--border-subtle)] p-2 sm:p-4"
          >
            <svg
              viewBox="0 0 640 360"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto text-[var(--text-primary)] relative z-10"
              role="img"
              aria-label="Architectural continuity loop diagram connecting Architect, Engineer, and Evolve"
            >
              <defs>
                <linearGradient id="nl-c-loop" x1="80" y1="180" x2="560" y2="180" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#078CE5" />
                  <stop offset="100%" stopColor="#00B69B" />
                </linearGradient>
              </defs>

              {/* Fine architectural axes */}
              <line x1="20" y1="180" x2="620" y2="180" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
              <line x1="320" y1="24" x2="320" y2="336" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />

              <g data-c-svg-group>
                {/* Concentric precision guide rings */}
                <circle cx="215" cy="180" r="108" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
                <circle cx="425" cy="180" r="108" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
                <circle
                  cx="320"
                  cy="180"
                  r="144"
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />

                {/* Secondary subtle vector trace */}
                <path
                  d="M 110 180 C 110 108, 225 108, 320 180 C 415 252, 530 252, 530 180 C 530 108, 415 108, 320 180 C 225 252, 110 252, 110 180 Z"
                  stroke="currentColor"
                  strokeOpacity="0.18"
                  strokeWidth="1.25"
                />

                {/* Primary Continuity Loop Path (animated stroke on scroll) */}
                <path
                  data-c-loop-path
                  d="M 110 180 C 110 108, 225 108, 320 180 C 415 252, 530 252, 530 180 C 530 108, 415 108, 320 180 C 225 252, 110 252, 110 180 Z"
                  stroke="url(#nl-c-loop)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Anchor points */}
                <circle cx="110" cy="180" r="5" fill="#078CE5" />
                <circle cx="320" cy="180" r="5" fill="#00B69B" />
                <circle cx="530" cy="180" r="5" fill="#00B69B" />
              </g>

              {/* Minimal architectural labels */}
              <text x="110" y="318" textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="13" fontWeight="500">
                Architect
              </text>
              <text x="320" y="318" textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="13" fontWeight="500">
                Engineer
              </text>
              <text x="530" y="318" textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="13" fontWeight="500">
                Evolve
              </text>
            </svg>
          </InteractiveSurface>
        </div>
      </div>
    </section>
  );
};
