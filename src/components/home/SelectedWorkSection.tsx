import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { useGsapContext } from '../../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { CASE_STUDIES } from '../../data/corporate';

export const SelectedWorkSection = () => {
  const featured = CASE_STUDIES[0]; // shopx.lk
  const otherCases = CASE_STUDIES.slice(1);

  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    const frame = el.querySelector('[data-sw-frame]');
    const img = el.querySelector('[data-sw-img]');

    if (frame) {
      gsap.fromTo(
        frame,
        { clipPath: 'inset(6% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top 88%',
            end: 'top 38%',
            scrub: 0.7,
          },
        }
      );
    }

    if (img) {
      gsap.fromTo(
        img,
        { yPercent: -5 },
        {
          yPercent: 5,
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
      id="selected-work"
      className="relative bg-[var(--bg-subtle)] border-t border-[var(--border-subtle)] py-24 sm:py-32"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
              Selected work across commerce and SaaS.
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Production engineering engagements built for high concurrency, operational accuracy,
              and clean user workflows.
            </p>
          </div>
          <Link
            to="/case-studies"
            className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors inline-flex items-center gap-1 self-start md:self-auto"
          >
            All case studies <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Featured Large Case Study: shopx.lk with real live screenshot */}
        {featured && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div
                data-sw-frame
                className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              >
                <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>{featured.clientOrProduct}</span>
                  <span className="font-mono text-[11px]">shopx.lk</span>
                </div>
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    data-sw-img
                    src="/images/products/shopx.jpg"
                    alt="Live storefront screenshot of ShopX.lk Marketplace"
                    loading="lazy"
                    className="w-full h-[110%] object-cover object-top will-change-transform"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-medium text-[#078CE5]">{featured.category}</span>
              <h3 className="font-editorial font-semibold text-2xl sm:text-3xl text-[var(--text-primary)] leading-tight">
                {featured.title}
              </h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {featured.challenge} {featured.approach}
              </p>

              <ul className="space-y-1.5 text-sm text-[var(--text-muted)] pt-1">
                {featured.deliverables.map((d) => (
                  <li key={d}>— {d}</li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <Link
                  to={`/case-studies#${featured.slug}`}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90 transition-opacity inline-flex items-center gap-2"
                >
                  Read case study <ArrowRight className="w-4 h-4" />
                </Link>
                {featured.liveUrl && (
                  <a
                    href={featured.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-[var(--text-secondary)] hover:text-[#078CE5] inline-flex items-center gap-1.5 transition-colors"
                  >
                    Visit shopx.lk <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Clean Hairline Index of Additional Case Studies */}
        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {otherCases.map((cs) => (
            <Link
              key={cs.slug}
              to={`/case-studies#${cs.slug}`}
              className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center group"
            >
              <span className="md:col-span-3 text-xs font-medium text-[var(--text-muted)]">
                {cs.category}
              </span>
              <span className="md:col-span-4 font-editorial font-semibold text-xl text-[var(--text-primary)] group-hover:text-[#078CE5] transition-colors">
                {cs.clientOrProduct}
              </span>
              <span className="md:col-span-4 text-sm text-[var(--text-secondary)]">
                {cs.summary}
              </span>
              <span className="md:col-span-1 flex md:justify-end">
                <ArrowUpRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[#078CE5] transition-colors" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
