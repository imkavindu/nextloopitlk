import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useGsapContext } from '../../hooks/useGsap';
import { useMagnetic } from '../../hooks/useInteractions';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { UPCOMING_TOOL_CATEGORIES } from '../../data/corporate';
import { getPublicProjectBySlug } from '../../data/projects';
import { InteractiveSurface } from '../InteractiveSurface';

export const UpcomingEcosystemSection = () => {
  const { theme } = useTheme();
  const studio = getPublicProjectBySlug('nextloop-studio');
  const tools = getPublicProjectBySlug('nextloop-tools');
  const studioCtaRef = useMagnetic<HTMLAnchorElement>(0.2);

  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    const studioBanner = el.querySelector('[data-ue-studio-banner]');
    const studioPhoto = el.querySelector('[data-ue-studio-photo]');
    const toolsPhoto = el.querySelector('[data-ue-tools-photo]');

    if (studioBanner) {
      gsap.fromTo(
        studioBanner,
        { clipPath: 'inset(6% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: studioBanner,
            start: 'top 90%',
            end: 'top 42%',
            scrub: 0.65,
          },
        }
      );
    }

    if (studioPhoto) {
      gsap.fromTo(
        studioPhoto,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: studioPhoto,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        }
      );
    }

    if (toolsPhoto) {
      gsap.fromTo(
        toolsPhoto,
        { scale: 1.07 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: toolsPhoto,
            start: 'top 90%',
            end: 'top 35%',
            scrub: 0.7,
          },
        }
      );
    }
  });

  const isDark = theme === 'dark';

  return (
    <section ref={scope} className="relative">
      {/* NextLoop Studio — Upcoming AI Business & Marketing Workspace */}
      {studio && (
        <div className="relative border-t border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-subtle)]">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
            <div data-ue-studio-banner>
              <InteractiveSurface
                tilt={1.4}
                scale={1.004}
                accent="blue"
                cursorLabel="STUDIO"
                className="relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] min-h-[500px] sm:min-h-[540px] flex items-center bg-[var(--bg-surface)]"
              >
                <img
                  data-ue-studio-photo
                  src={studio.image || '/images/home/studio-upcoming.jpg'}
                  alt="Conceptual architectural still-life representing the upcoming NextLoop Studio workspace"
                  loading="lazy"
                  className="absolute inset-0 w-full h-[112%] object-cover will-change-transform"
                />

                {/* Theme-adapted gradient scrim over left negative space */}
                <div
                  aria-hidden
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: isDark
                      ? 'linear-gradient(95deg, rgba(8,9,11,0.96) 0%, rgba(8,9,11,0.82) 52%, rgba(8,9,11,0.24) 100%)'
                      : 'linear-gradient(95deg, rgba(245,248,252,0.97) 0%, rgba(245,248,252,0.86) 54%, rgba(245,248,252,0.24) 100%)',
                  }}
                />

                <div className="relative z-10 p-8 sm:p-12 lg:p-16 max-w-2xl space-y-6">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                    <span className="text-[#078CE5]">Upcoming Platform</span>
                    <span className="text-[var(--text-muted)] font-mono">
                      · {studio.plannedDomain}
                    </span>
                  </div>

                  <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
                    NextLoop Studio
                  </h2>

                  <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                    {studio.overview}
                  </p>

                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    <Link
                      ref={studioCtaRef}
                      to="/products/nextloop-studio"
                      className="btn-editorial-primary group px-6 py-3 rounded-lg text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-95 inline-flex items-center gap-2"
                    >
                      Platform roadmap{' '}
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                    <Link
                      to="/contact"
                      className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors"
                    >
                      Request updates
                    </Link>
                  </div>
                </div>
              </InteractiveSurface>
            </div>
          </div>
        </div>
      )}

      {/* NextLoop Tools — Upcoming Free Online Tools Platform */}
      {tools && (
        <div className="bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] py-24 sm:py-32">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                  <span className="text-[#00B69B]">Upcoming Platform</span>
                  <span className="text-[var(--text-muted)] font-mono">
                    · {tools.plannedDomain}
                  </span>
                </div>

                <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[2.85rem] leading-[1.08] tracking-[-0.035em] text-[var(--text-primary)]">
                  NextLoop Tools — utility infrastructure for builders.
                </h2>

                <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                  {tools.overview}
                </p>

                <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                  {UPCOMING_TOOL_CATEGORIES.map((cat) => (
                    <div key={cat.title} className="py-4 space-y-1">
                      <h3 className="font-editorial font-semibold text-base text-[var(--text-primary)]">
                        {cat.title}
                      </h3>
                      <p className="text-sm text-[var(--text-muted)]">{cat.description}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <Link
                    to="/tools"
                    className="group text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors inline-flex items-center gap-1"
                  >
                    Explore tools preview{' '}
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <InteractiveSurface
                  tilt={2}
                  scale={1.005}
                  accent="teal"
                  cursorMedia
                  className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                >
                  <img
                    data-ue-tools-photo
                    src={tools.image || '/images/home/tools-upcoming.jpg'}
                    alt="Precision anodized slate and aluminum drafting blocks representing NextLoop Tools"
                    loading="lazy"
                    className="w-full h-full object-cover will-change-transform"
                  />
                </InteractiveSurface>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
