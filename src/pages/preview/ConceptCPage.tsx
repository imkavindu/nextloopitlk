import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ConceptNav } from '../../components/concepts/ConceptNav';
import { SEOHead } from '../../components/SEOHead';
import { useGsapContext } from '../../hooks/useGsap';
import { gsap, EASE, prefersReducedMotion } from '../../lib/gsap';
import { COMPANY_INFO } from '../../data/corporate';

const CORE_DISCIPLINES = [
  {
    name: 'Custom Software',
    summary:
      'End-to-end engineering of web applications, internal platforms, and resilient API architectures built for long-term ownership.',
    to: '/solutions#custom-software',
  },
  {
    name: 'Web & E-Commerce',
    summary:
      'High-speed corporate web platforms and scalable online commerce storefronts with seamless payment and courier integrations.',
    to: '/solutions#web-ecommerce',
  },
  {
    name: 'SaaS Platforms',
    summary:
      'Multi-tenant cloud software designed from initial workspace isolation and access control through production scale.',
    to: '/solutions#saas-development',
  },
  {
    name: 'AI & Automation',
    summary:
      'Server-side AI workflows, conversational assistants, and operational screening pipelines governed by human oversight.',
    to: '/solutions#ai-automation',
  },
] as const;

export const ConceptCPage = () => {
  const scope = useGsapContext<HTMLDivElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    // Gentle typographic entrance
    gsap.from(el.querySelectorAll('[data-c-enter]'), {
      y: 20,
      opacity: 0,
      duration: 0.85,
      stagger: 0.08,
      ease: EASE.expo,
      clearProps: 'transform,opacity',
    });

    // Choreographed SVG Continuity Loop stroke draw + gentle rotation on scroll
    const heroEl = el.querySelector('[data-c-hero]');
    const loopPath = el.querySelector<SVGPathElement>('[data-c-loop-path]');
    const svgGroup = el.querySelector('[data-c-svg-group]');
    const nextSec = el.querySelector('[data-c-next]');
    const spine = el.querySelector('[data-c-spine]');
    const rowRules = el.querySelectorAll('[data-c-row-rule]');

    if (loopPath && heroEl) {
      const len = loopPath.getTotalLength();
      gsap.set(loopPath, { strokeDasharray: len, strokeDashoffset: len * 0.22 });
      gsap.to(loopPath, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: heroEl,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });
    }

    if (svgGroup && heroEl) {
      gsap.to(svgGroup, {
        rotation: 16,
        scale: 0.95,
        transformOrigin: '50% 50%',
        ease: 'none',
        scrollTrigger: {
          trigger: heroEl,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });
    }

    if (nextSec && spine) {
      gsap.fromTo(
        spine,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: nextSec,
            start: 'top 80%',
            end: 'bottom 75%',
            scrub: 0.6,
          },
        }
      );
    }

    rowRules.forEach((rule) => {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: rule,
            start: 'top 94%',
            end: 'top 76%',
            scrub: 0.45,
          },
        }
      );
    });
  });

  return (
    <div ref={scope} className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SEOHead
        title="Concept C — Minimal Architectural | NextLoop IT"
        description="Minimal architectural typographic hero concept for NextLoop IT (Pvt) Ltd."
        path="/preview/concept-c"
      />
      <ConceptNav variant="minimal" />

      {/* Minimal Architectural Hero */}
      <section
        data-c-hero
        className="pt-32 pb-16 sm:pt-40 sm:pb-20 lg:pt-44 lg:pb-24 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12"
      >
        <h1
          data-c-enter
          className="font-editorial font-semibold text-[2.45rem] sm:text-[4rem] lg:text-[5.25rem] leading-[0.98] tracking-[-0.04em] text-[var(--text-primary)] max-w-5xl"
        >
          Quietly engineered software for ambitious teams.
        </h1>

        <div className="border-t border-[var(--border-subtle)] mt-12 sm:mt-16 pt-12 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Narrative & Action */}
          <div data-c-enter className="lg:col-span-5 space-y-8">
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-md">
              We design and build custom software, digital platforms, and AI-powered systems with
              structural precision and long-term reliability.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <Link
                to="/contact"
                className="px-6 py-3 rounded-lg text-sm font-semibold bg-[#078CE5] text-white hover:bg-[#0677c4] transition-colors inline-flex items-center gap-2"
              >
                Start a project <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/company"
                className="text-sm font-medium text-[var(--text-primary)] hover:text-[#078CE5] transition-colors inline-flex items-center gap-1"
              >
                Read about NextLoop IT <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="pt-6 text-xs text-[var(--text-muted)]">
              {COMPANY_INFO.legalName} · {COMPANY_INFO.country}
            </div>
          </div>

          {/* Right Bespoke Continuity Loop Architectural Line Drawing */}
          <div data-c-enter className="lg:col-span-7">
            <div className="w-full max-w-[660px] lg:ml-auto">
              <svg
                viewBox="0 0 640 360"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto text-[var(--text-primary)]"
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
                  <circle cx="320" cy="180" r="144" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="4 6" />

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
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Architectural Spine Disciplines */}
      <section
        data-c-next
        className="py-20 sm:py-28 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 relative pl-6">
            <div
              data-c-spine
              aria-hidden
              className="absolute left-0 top-1 bottom-1 w-[2px] bg-gradient-to-b from-[#078CE5] to-[#00B69B] origin-top"
            />
            <h2 className="font-editorial font-semibold text-3xl sm:text-4xl leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)]">
              Four disciplines, one cohesive standard.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mt-4 max-w-sm">
              Every engagement follows a unified standard of type-safe engineering, clear
              documentation, and reliable operation.
            </p>
          </div>

          <div className="lg:col-span-8">
            {CORE_DISCIPLINES.map((d) => (
              <div key={d.name} className="relative py-8">
                <div
                  data-c-row-rule
                  className="h-px w-full bg-[var(--border-subtle)] origin-left absolute top-0 left-0"
                />
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
                  <h3 className="sm:col-span-4 font-editorial font-semibold text-xl text-[var(--text-primary)]">
                    {d.name}
                  </h3>
                  <p className="sm:col-span-7 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {d.summary}
                  </p>
                  <div className="sm:col-span-1 flex sm:justify-end">
                    <Link
                      to={d.to}
                      aria-label={`Explore ${d.name}`}
                      className="text-[var(--text-muted)] hover:text-[#078CE5] transition-colors"
                    >
                      <ArrowUpRight className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            <div className="h-px w-full bg-[var(--border-subtle)]" />
          </div>
        </div>
      </section>
    </div>
  );
};
