import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useGsapContext } from '../../hooks/useGsap';
import { ScrollTrigger, prefersReducedMotion } from '../../lib/gsap';
import { InteractiveSurface } from '../InteractiveSurface';

const SOLUTION_CHAPTERS = [
  {
    id: 'custom-software',
    title: 'Software Development',
    summary:
      'Custom web applications, internal operations software, and API-driven platforms engineered with clean modular architecture and strict TypeScript.',
    focus: 'End-to-end architecture, APIs, and maintainable application codebases',
    image: '/images/home/solutions-craft.jpg',
    alt: 'Quiet architectural glass-walled engineering workspace at twilight',
  },
  {
    id: 'web-ecommerce',
    title: 'Web Development',
    summary:
      'High-speed corporate web platforms built for technical SEO clarity, accessible typography, semantic dark and light theming, and rapid initial load.',
    focus: 'Editorial corporate platforms, accessibility, and Core Web Vitals performance',
    image: '/images/home/editorial-studio.jpg',
    alt: 'Engineer focused at a calm twilight studio workstation',
  },
  {
    id: 'web-ecommerce-commerce',
    title: 'E-Commerce Systems',
    summary:
      'Scalable storefronts and multi-vendor marketplaces engineered for predictable checkouts, payment gateway reliability, and automated logistics workflows.',
    focus: 'Storefronts, inventory synchronization, and carrier integrations',
    image: '/images/home/solutions-craft.jpg',
    alt: 'Modern stone and glass engineering room representing reliable commerce systems',
  },
  {
    id: 'ai-automation',
    title: 'AI Automation',
    summary:
      'Server-side conversational assistants, intelligent screening pipelines, and human-reviewed automation integrated cleanly into business workflows.',
    focus: 'Rate-limited LLM pipelines, screening workflows, and human oversight',
    image: '/images/home/editorial-studio.jpg',
    alt: 'Focused engineering environment at blue hour',
  },
  {
    id: 'saas-development',
    title: 'SaaS Platforms',
    summary:
      'Multi-tenant software products architected from tenant data isolation and role-based access control through iterative production releases.',
    focus: 'Multi-tenant workspaces, RBAC governance, and cloud operations',
    image: '/images/home/solutions-craft.jpg',
    alt: 'Architectural engineering room representing long-term SaaS platforms',
  },
] as const;

export const SolutionsStorySection = () => {
  const [activeIdx, setActiveIdx] = useState(0);

  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;
    if (window.innerWidth < 1024) return;

    ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const nextIdx = Math.min(
          SOLUTION_CHAPTERS.length - 1,
          Math.floor(self.progress * SOLUTION_CHAPTERS.length)
        );
        setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
      },
    });
  });

  const active = SOLUTION_CHAPTERS[activeIdx];

  return (
    <section
      ref={scope}
      id="solutions-story"
      className="relative bg-[var(--bg-subtle)] border-t border-[var(--border-subtle)] lg:min-h-[205vh] scroll-mt-20"
    >
      <div className="lg:sticky lg:top-20 lg:min-h-[calc(100vh-5rem)] flex items-center py-20 sm:py-24 lg:py-12">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Interactive Discipline List */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-3">
                <h2 className="font-editorial font-semibold text-3xl sm:text-4xl leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)]">
                  Five practices, one engineering standard.
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  Scroll or select a practice to inspect how NextLoop IT approaches software
                  delivery.
                </p>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                {SOLUTION_CHAPTERS.map((item, idx) => {
                  const selected = idx === activeIdx;
                  const targetHash =
                    item.id === 'web-ecommerce-commerce' ? 'web-ecommerce' : item.id;
                  return (
                    <div
                      key={item.id}
                      className={`transition-colors ${
                        selected
                          ? 'border-l-2 border-l-[#078CE5] pl-4 bg-[var(--bg-hover)]/45'
                          : 'pl-0 hover:bg-[var(--bg-hover)]/35'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        aria-expanded={selected}
                        data-cursor="SELECT"
                        className="w-full py-4 px-2 flex items-center justify-between gap-3 text-left"
                      >
                        <span
                          className={`font-editorial font-semibold text-lg transition-colors ${
                            selected
                              ? 'text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span
                          className={`w-2 h-2 rounded-full transition-colors ${
                            selected ? 'bg-[#078CE5]' : 'bg-transparent'
                          }`}
                          aria-hidden
                        />
                      </button>

                      {selected && (
                        <div className="px-2 pb-4 space-y-3">
                          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                            {item.summary}
                          </p>
                          <Link
                            to={`/solutions#${targetHash}`}
                            className="group inline-flex items-center gap-1 text-xs font-semibold text-[#078CE5] hover:underline"
                          >
                            Explore practice{' '}
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Sticky Visual Storytelling Photograph with Interactive Surface */}
            <div className="lg:col-span-7 space-y-3">
              <InteractiveSurface
                tilt={2}
                scale={1.005}
                accent="blue"
                cursorMedia
                className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              >
                {SOLUTION_CHAPTERS.map((item, idx) => (
                  <img
                    key={item.id}
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                      idx === activeIdx
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-[1.03] pointer-events-none'
                    }`}
                  />
                ))}

                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-[#08090b]/92 via-[#08090b]/28 to-transparent pointer-events-none"
                />

                <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-7">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-[#f5f5f5]">
                    <div>
                      <div className="font-editorial font-semibold text-xl sm:text-2xl">
                        {active.title}
                      </div>
                      <p className="text-xs sm:text-sm text-[#d4d4d8] mt-1 max-w-lg">
                        {active.focus}
                      </p>
                    </div>
                    <Link
                      to="/solutions"
                      className="group text-xs font-semibold text-[#f5f5f5] border-b border-white/40 pb-0.5 hover:border-[#00B69B] hover:text-[#00B69B] transition-colors inline-flex items-center gap-1 shrink-0 self-start sm:self-end"
                    >
                      All practices{' '}
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                </div>
              </InteractiveSurface>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
