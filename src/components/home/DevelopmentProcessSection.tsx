import { useGsapContext } from '../../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { DEVELOPMENT_PROCESS } from '../../data/corporate';
import { InteractiveSurface } from '../InteractiveSurface';

export const DevelopmentProcessSection = () => {
  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    const spine = el.querySelector('[data-dp-spine]');
    const rules = el.querySelectorAll('[data-dp-rule]');

    if (spine) {
      gsap.fromTo(
        spine,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 72%',
            end: 'bottom 78%',
            scrub: 0.6,
          },
        }
      );
    }

    rules.forEach((rule) => {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: rule,
            start: 'top 92%',
            end: 'top 70%',
            scrub: 0.5,
          },
        }
      );
    });
  });

  return (
    <section
      ref={scope}
      id="development-process"
      className="relative bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] py-24 sm:py-32 scroll-mt-20"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Intro with Connected Spine */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 relative pl-6">
            <div
              data-dp-spine
              aria-hidden
              className="absolute left-0 top-1 bottom-1 w-[2px] bg-gradient-to-b from-[#078CE5] to-[#00B69B] origin-top"
            />
            <div className="space-y-4">
              <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[2.85rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
                How we take software from specification to production.
              </h2>
              <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-md">
                A transparent, milestone-driven engineering workflow designed for predictable
                delivery, security review, and long-term ownership.
              </p>
            </div>
          </div>

          {/* Right Connected Architectural Stages */}
          <div className="lg:col-span-7">
            {DEVELOPMENT_PROCESS.map((stage) => (
              <InteractiveSurface
                key={stage.num}
                tilt={0}
                scale={1}
                accent="blue"
                className="relative py-8 sm:py-10 px-4 -mx-4 rounded-xl"
              >
                <div
                  data-dp-rule
                  className="h-px w-full bg-[var(--border-subtle)] origin-left absolute top-0 left-0"
                />
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                  <div className="sm:col-span-4 space-y-1">
                    <span className="text-xs font-medium text-[#078CE5]">
                      Stage {stage.num}
                    </span>
                    <h3 className="font-editorial font-semibold text-2xl text-[var(--text-primary)]">
                      {stage.title}
                    </h3>
                  </div>

                  <div className="sm:col-span-8 space-y-4">
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                      {stage.summary}
                    </p>
                    <ul className="space-y-1 text-sm text-[var(--text-muted)]">
                      {stage.tasks.map((t) => (
                        <li key={t.id}>— {t.label}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </InteractiveSurface>
            ))}
            <div className="h-px w-full bg-[var(--border-subtle)]" />
          </div>
        </div>
      </div>
    </section>
  );
};
