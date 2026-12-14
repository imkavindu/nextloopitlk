import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ConceptNav } from '../../components/concepts/ConceptNav';
import { SEOHead } from '../../components/SEOHead';
import { useGsapContext } from '../../hooks/useGsap';
import { gsap, EASE, prefersReducedMotion } from '../../lib/gsap';
import { COMPANY_INFO, PRODUCTS } from '../../data/corporate';

const DISCIPLINES = [
  {
    title: 'Custom Software',
    body: 'Mission-critical web applications, internal operations platforms, and well-structured APIs built with strict TypeScript for teams that plan in years, not weeks.',
  },
  {
    title: 'Live SaaS & Commerce',
    body: 'Multi-tenant cloud software and high-concurrency e-commerce systems engineered for predictable checkout flows, courier integrations, and day-to-day operational clarity.',
  },
  {
    title: 'Applied AI Systems',
    body: 'Server-side language workflows, automated screening, and human-reviewed intelligence integrated directly into existing business operations.',
  },
] as const;

const VERIFIED_SYSTEMS = ['omnidesk', 'salonsync', 'xeviocard'] as const;

export const ConceptAPage = () => {
  const verifiedProducts = VERIFIED_SYSTEMS.map((slug) =>
    PRODUCTS.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const scope = useGsapContext<HTMLDivElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    // Gentle editorial entrance on mount
    gsap.from(el.querySelectorAll('[data-a-enter]'), {
      y: 22,
      opacity: 0,
      duration: 0.85,
      stagger: 0.08,
      ease: EASE.expo,
      clearProps: 'transform,opacity',
    });

    // Hero-to-Section-2 reversible scroll choreography
    const heroEl = el.querySelector('[data-a-hero]');
    const portrait = el.querySelector('[data-a-portrait]');
    const inset = el.querySelector('[data-a-inset]');
    const nextSec = el.querySelector('[data-a-next]');
    const rule = el.querySelector('[data-a-rule]');
    const cols = el.querySelectorAll('[data-a-col]');

    if (heroEl && portrait) {
      gsap.fromTo(
        portrait,
        { scale: 1, clipPath: 'inset(0% 0% 0% 0%)' },
        {
          scale: 1.07,
          clipPath: 'inset(3% 0% 5% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      );
    }

    if (heroEl && inset) {
      gsap.fromTo(
        inset,
        { y: 0 },
        {
          y: 52,
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      );
    }

    if (nextSec && rule) {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: nextSec,
            start: 'top 88%',
            end: 'top 42%',
            scrub: 0.6,
          },
        }
      );
    }

    if (nextSec && cols.length) {
      gsap.fromTo(
        cols,
        { y: 26, opacity: 0.35 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: nextSec,
            start: 'top 84%',
            end: 'top 38%',
            scrub: 0.6,
          },
        }
      );
    }
  });

  return (
    <div ref={scope} className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SEOHead
        title="Concept A — Editorial Corporate | NextLoop IT"
        description="Editorial corporate hero concept for NextLoop IT (Pvt) Ltd."
        path="/preview/concept-a"
      />
      <ConceptNav variant="editorial" />

      {/* Hero Section */}
      <section
        data-a-hero
        className="pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-end min-h-[calc(100vh-11rem)]">
          {/* Left Asymmetric Editorial Column */}
          <div className="lg:col-span-6 space-y-8 lg:pb-6">
            <h1
              data-a-enter
              className="font-editorial font-semibold text-[2.45rem] sm:text-[3.6rem] lg:text-[4.5rem] leading-[1.03] tracking-[-0.035em] text-[var(--text-primary)]"
            >
              Software built to carry what comes next.
            </h1>

            <p
              data-a-enter
              className="text-base sm:text-lg text-[var(--text-secondary)] max-w-lg leading-relaxed"
            >
              NextLoop IT (Pvt) Ltd designs and engineers custom software, commerce platforms, and
              AI systems for organizations that build for the long term.
            </p>

            <div data-a-enter className="flex flex-wrap items-center gap-6 pt-1">
              <Link
                to="/contact"
                className="px-6 py-3.5 rounded-md text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90 transition-opacity inline-flex items-center gap-2"
              >
                Start a conversation <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products"
                className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:border-[#078CE5] hover:text-[#078CE5] transition-colors inline-flex items-center gap-1"
              >
                Explore our products <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div
              data-a-enter
              className="pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-8 gap-y-2 text-xs text-[var(--text-muted)]"
            >
              <span>{COMPANY_INFO.legalName}</span>
              <span>Colombo, {COMPANY_INFO.country}</span>
              <span>Software, SaaS &amp; AI</span>
            </div>
          </div>

          {/* Right Photographic Diptych */}
          <div data-a-enter className="lg:col-span-6 md:pl-10 md:pb-8">
            <div className="relative">
              <div className="aspect-[4/5] w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <img
                  data-a-portrait
                  src="/images/hero/editorial-studio.jpg"
                  alt="Software engineer working at a calm dusk studio desk overlooking the city"
                  className="w-full h-full object-cover will-change-transform"
                />
              </div>

              {/* Secondary Detail Inset — Desktop/Tablet Only */}
              <div
                data-a-inset
                className="hidden md:block absolute -left-10 -bottom-8 w-[52%] aspect-[4/3] overflow-hidden border-[8px] border-[var(--bg-canvas)] bg-[var(--bg-surface)] shadow-2xl will-change-transform"
              >
                <img
                  src="/images/hero/editorial-craft.jpg"
                  alt="Hands typing on a matte dark keyboard beside wireframe sketches in a notebook"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Engineering Clarity Across Three Disciplines */}
      <section
        data-a-next
        className="py-20 sm:py-28 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12"
      >
        <div
          data-a-rule
          className="h-px w-full bg-[var(--border-strong)] origin-left mb-14 sm:mb-16"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
          <div data-a-col className="lg:col-span-5">
            <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[2.8rem] leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)]">
              Engineering clarity across three disciplines.
            </h2>
          </div>
          <div data-a-col className="lg:col-span-7 flex items-end">
            <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              From client software systems to our own multi-tenant platforms, every engagement is
              grounded in maintainable architecture, reliable performance, and clean execution.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 pb-16 border-b border-[var(--border-subtle)]">
          {DISCIPLINES.map((item) => (
            <div key={item.title} data-a-col className="space-y-3">
              <h3 className="font-editorial font-semibold text-xl text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        {/* Restrained Live Products Row */}
        <div data-a-col className="pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <p className="text-sm font-medium text-[var(--text-muted)]">
              Verified platforms engineered by {COMPANY_INFO.legalName}
            </p>
          </div>
          <div className="lg:col-span-8 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
            {verifiedProducts.map((p) => (
              <Link
                key={p.slug}
                to={`/products/${p.slug}`}
                className="py-5 flex items-center justify-between gap-4 group"
              >
                <div>
                  <span className="font-editorial font-semibold text-lg text-[var(--text-primary)] group-hover:text-[#078CE5] transition-colors">
                    {p.name}
                  </span>
                  <span className="block text-sm text-[var(--text-muted)] mt-0.5">
                    {p.tagline}
                  </span>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[#078CE5] shrink-0 transition-colors" />
              </Link>
            ))}
            <Link
              to="/case-studies#shopx-lk"
              className="py-5 flex items-center justify-between gap-4 group"
            >
              <div>
                <span className="font-editorial font-semibold text-lg text-[var(--text-primary)] group-hover:text-[#078CE5] transition-colors">
                  shopx.lk
                </span>
                <span className="block text-sm text-[var(--text-muted)] mt-0.5">
                  High-concurrency e-commerce marketplace engineering
                </span>
              </div>
              <ArrowUpRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[#078CE5] shrink-0 transition-colors" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
