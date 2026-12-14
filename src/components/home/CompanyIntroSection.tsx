import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useGsapContext } from '../../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { COMPANY_INFO } from '../../data/corporate';
import { InteractiveSurface } from '../InteractiveSurface';

const VERIFIED_FACTS = [
  { label: 'Entity', value: COMPANY_INFO.legalName },
  { label: 'Location', value: COMPANY_INFO.country },
  { label: 'Established', value: COMPANY_INFO.foundedDisplay },
] as const;

export const CompanyIntroSection = () => {
  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    const maskHeading = el.querySelector('[data-ci-heading]');
    const frame = el.querySelector('[data-ci-frame]');
    const photo = el.querySelector('[data-ci-photo]');

    if (maskHeading) {
      gsap.fromTo(
        maskHeading,
        { yPercent: 36, opacity: 0.2 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.6,
          },
        }
      );
    }

    if (frame) {
      gsap.fromTo(
        frame,
        { clipPath: 'inset(8% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top 88%',
            end: 'top 35%',
            scrub: 0.7,
          },
        }
      );
    }

    if (photo) {
      gsap.fromTo(
        photo,
        { scale: 1.09 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: frame || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        }
      );
    }
  });

  return (
    <section
      ref={scope}
      className="relative z-20 bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] py-24 sm:py-32"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Verified Identity & Narrative */}
          <div className="lg:col-span-5 space-y-7">
            <div className="overflow-hidden">
              <h2
                data-ci-heading
                className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[2.85rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]"
              >
                A technology company built for systems that last.
              </h2>
            </div>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              {COMPANY_INFO.legalName} engineers custom software, scalable web and commerce
              platforms, multi-tenant SaaS systems, and practical AI automation. Every engagement is
              shaped by long-term maintainability, security, and architectural clarity.
            </p>

            <dl className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {VERIFIED_FACTS.map((fact) => (
                <div key={fact.label} className="py-3.5 flex items-center justify-between gap-4 text-sm">
                  <dt className="text-[var(--text-muted)]">{fact.label}</dt>
                  <dd className="font-medium text-[var(--text-primary)] text-right">{fact.value}</dd>
                </div>
              ))}
            </dl>

            <div>
              <Link
                to="/company"
                className="group text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors inline-flex items-center gap-1"
              >
                About NextLoop IT{' '}
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          {/* Right Large Editorial Photograph with Interactive Surface & Masked Reveal */}
          <div className="lg:col-span-7">
            <InteractiveSurface
              tilt={2}
              scale={1.005}
              accent="teal"
              cursorMedia
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
            >
              <div data-ci-frame className="aspect-[16/10] w-full overflow-hidden">
                <img
                  data-ci-photo
                  src="/images/home/editorial-craft.jpg"
                  alt="Hands working on a matte dark keyboard beside architectural wireframe sketches"
                  loading="lazy"
                  className="w-full h-full object-cover will-change-transform"
                />
              </div>
            </InteractiveSurface>
          </div>
        </div>
      </div>
    </section>
  );
};
