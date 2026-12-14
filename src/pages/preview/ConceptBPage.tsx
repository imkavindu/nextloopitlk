import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ConceptNav } from '../../components/concepts/ConceptNav';
import { SEOHead } from '../../components/SEOHead';
import { useTheme } from '../../context/ThemeContext';
import { useGsapContext } from '../../hooks/useGsap';
import { gsap, EASE, prefersReducedMotion } from '../../lib/gsap';
import { COMPANY_INFO, PRODUCTS } from '../../data/corporate';

const LIVE_PRODUCTS = ['omnidesk', 'salonsync', 'xeviocard'] as const;

export const ConceptBPage = () => {
  const { theme } = useTheme();
  const photoDriftRef = useRef<HTMLImageElement>(null);

  const livePlatforms = LIVE_PRODUCTS.map((slug) =>
    PRODUCTS.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const scope = useGsapContext<HTMLDivElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    // Hero copy entrance
    gsap.from(el.querySelectorAll('[data-b-enter]'), {
      y: 26,
      opacity: 0,
      duration: 0.9,
      stagger: 0.08,
      ease: EASE.expo,
      clearProps: 'transform,opacity',
    });

    // Desktop sticky curtain & inset transition (lg+)
    const runway = el.querySelector('[data-b-runway]');
    const frame = el.querySelector('[data-b-frame]');
    const copy = el.querySelector('[data-b-copy]');
    const photo = el.querySelector('[data-b-photo]');
    const nextSec = el.querySelector('[data-b-next]');
    const nextMask = el.querySelector('[data-b-mask-heading]');

    if (window.innerWidth >= 1024 && runway && frame && copy && photo) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runway,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
        },
      });

      tl.to(copy, { y: -48, opacity: 0.15, ease: 'none' }, 0)
        .fromTo(
          frame,
          { scale: 1, borderRadius: '0px' },
          { scale: 0.9, borderRadius: '24px', ease: 'none' },
          0
        )
        .fromTo(photo, { scale: 1.06 }, { scale: 1, ease: 'none' }, 0);
    }

    if (nextSec && nextMask) {
      gsap.fromTo(
        nextMask,
        { yPercent: 100 },
        {
          yPercent: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: nextSec,
            start: 'top 86%',
            end: 'top 42%',
            scrub: 0.6,
          },
        }
      );
    }
  });

  // Subtle pointer optical drift on desktop fine pointer
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    const onMove = (e: PointerEvent) => {
      if (!photoDriftRef.current) return;
      const dx = (e.clientX / window.innerWidth - 0.5) * -14;
      const dy = (e.clientY / window.innerHeight - 0.5) * -10;
      photoDriftRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const isDark = theme === 'dark';
  const heroImage = isDark ? '/images/hero/studio-dusk.jpg' : '/images/hero/studio-day.jpg';
  const heroAlt = isDark
    ? 'Architectural technology studio interior at blue hour overlooking city lights'
    : 'Bright daylight technology studio oak table during software architecture planning';

  return (
    <div ref={scope} className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SEOHead
        title="Concept B — Immersive Architectural Story | NextLoop IT"
        description="Immersive full-width photographic hero and curtain scroll concept for NextLoop IT (Pvt) Ltd."
        path="/preview/concept-b"
      />
      <ConceptNav variant="overlay" />

      {/* Sticky Scroll Runway on Desktop (Natural Tall Hero on Mobile) */}
      <section data-b-runway className="relative lg:h-[185vh]">
        <div className="lg:sticky lg:top-0 lg:h-screen w-full overflow-hidden flex items-center justify-center bg-[var(--bg-canvas)]">
          <div
            data-b-frame
            className="relative w-full min-h-[100svh] lg:min-h-0 lg:h-full overflow-hidden flex items-end will-change-transform"
          >
            {/* Full-bleed Theme-Matched Architectural Photograph */}
            <div className="absolute inset-[-18px] pointer-events-none">
              <img
                ref={photoDriftRef}
                data-b-photo
                src={heroImage}
                alt={heroAlt}
                className="w-full h-full object-cover transition-transform duration-200 ease-out will-change-transform"
              />
            </div>

            {/* Top subtle scrim for overlay navbar legibility */}
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-32 pointer-events-none"
              style={{
                background: isDark
                  ? 'linear-gradient(to bottom, rgba(6,24,47,0.72) 0%, rgba(6,24,47,0) 100%)'
                  : 'linear-gradient(to bottom, rgba(245,248,252,0.82) 0%, rgba(245,248,252,0) 100%)',
              }}
            />

            {/* Lower-Left Editorial Scrim */}
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isDark
                  ? 'linear-gradient(12deg, rgba(6,24,47,0.94) 0%, rgba(6,24,47,0.68) 48%, rgba(6,24,47,0.18) 100%)'
                  : 'linear-gradient(12deg, rgba(245,248,252,0.97) 0%, rgba(245,248,252,0.82) 52%, rgba(245,248,252,0.16) 100%)',
              }}
            />

            {/* Lower-Left Editorial Typography */}
            <div
              data-b-copy
              className="relative z-10 max-w-[1380px] mx-auto w-full px-5 sm:px-8 lg:px-12 pb-12 sm:pb-16 lg:pb-20 pt-32"
            >
              <div className="max-w-3xl space-y-6">
                <h1
                  data-b-enter
                  className="font-editorial font-semibold text-[2.55rem] sm:text-[3.9rem] lg:text-[5.1rem] leading-[0.99] tracking-[-0.04em] text-[var(--text-primary)]"
                >
                  Engineering digital platforms with lasting craft.
                </h1>

                <p
                  data-b-enter
                  className="text-base sm:text-lg text-[var(--text-secondary)] max-w-xl leading-relaxed"
                >
                  {COMPANY_INFO.legalName} partners with businesses to build custom software,
                  scalable web platforms, and practical AI systems.
                </p>

                <div data-b-enter className="flex flex-wrap items-center gap-6 pt-1">
                  <Link
                    to="/contact"
                    className="px-6 py-3.5 rounded-lg text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90 transition-opacity inline-flex items-center gap-2"
                  >
                    Schedule a consultation <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/case-studies"
                    className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors inline-flex items-center gap-1"
                  >
                    See selected work <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Built to Run in Production (Curtain Reveal) */}
      <section
        data-b-next
        className="relative z-20 bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] py-20 sm:py-28"
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7 overflow-hidden">
              <h2
                data-b-mask-heading
                className="font-editorial font-semibold text-3xl sm:text-5xl lg:text-[3.4rem] leading-[1.04] tracking-[-0.035em] text-[var(--text-primary)]"
              >
                Built to run in production.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                Alongside client engineering engagements, {COMPANY_INFO.legalName} develops and
                operates live software platforms across commerce operations, scheduling SaaS, and
                connected hardware.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 pt-10 border-t border-[var(--border-subtle)]">
            {livePlatforms.map((platform) => (
              <div
                key={platform.slug}
                className="flex flex-col justify-between gap-4 pb-8 border-b border-[var(--border-subtle)]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial font-semibold text-2xl text-[var(--text-primary)]">
                      {platform.name}
                    </h3>
                    <span className="text-xs font-medium text-[#00B69B]">
                      {platform.statusLabel}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[var(--text-secondary)]">
                    {platform.tagline}
                  </p>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {platform.summary}
                  </p>
                </div>
                <div className="flex items-center gap-5 pt-2">
                  <Link
                    to={`/products/${platform.slug}`}
                    className="text-sm font-semibold text-[var(--text-primary)] hover:text-[#078CE5] inline-flex items-center gap-1 transition-colors"
                  >
                    Overview <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  {platform.externalUrl && (
                    <a
                      href={platform.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      Visit platform
                    </a>
                  )}
                </div>
              </div>
            ))}

            <div className="flex flex-col justify-between gap-4 pb-8 border-b border-[var(--border-subtle)]">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial font-semibold text-2xl text-[var(--text-primary)]">
                    shopx.lk
                  </h3>
                  <span className="text-xs font-medium text-[#00B69B]">Live System</span>
                </div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">
                  High-Concurrency E-Commerce Marketplace
                </p>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Online marketplace engineered for fast catalog browsing, responsive mobile
                  commerce UX, and streamlined checkout flows.
                </p>
              </div>
              <div className="flex items-center gap-5 pt-2">
                <Link
                  to="/case-studies#shopx-lk"
                  className="text-sm font-semibold text-[var(--text-primary)] hover:text-[#078CE5] inline-flex items-center gap-1 transition-colors"
                >
                  Case study <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
