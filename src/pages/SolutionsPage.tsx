import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { InteractiveSurface } from '../components/InteractiveSurface';
import { SOLUTIONS } from '../data/corporate';

export const SolutionsPage = () => {
  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title="Solutions & Services"
        description="Custom software development, web & e-commerce engineering, AI solutions & automation, SaaS product development, digital business solutions, and technology consulting."
        path="/solutions"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        <header className="max-w-3xl space-y-4">
          <span className="eyebrow">Solutions &amp; Services</span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            Technology Solutions Built for Production Reliability
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            Every engagement combines disciplined software architecture, modern user experience, and
            clear operational outcomes.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {SOLUTIONS.map((sol, idx) => (
            <section
              key={sol.id}
              id={sol.id}
              className="scroll-mt-24 flex"
            >
              <InteractiveSurface
                tilt={1.6}
                scale={1.004}
                accent={idx % 2 === 1 ? 'teal' : 'blue'}
                className="surface-card rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6 w-full"
              >
                <div className="relative z-10 space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                    <sol.icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
                    {sol.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {sol.summary}
                  </p>

                  <div className="pt-2 space-y-2">
                    <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      Key Deliverables
                    </h3>
                    <ul className="space-y-2">
                      {sol.deliverables.map((item) => (
                        <li
                          key={item}
                          className="text-sm text-[var(--text-secondary)] flex items-start gap-2.5"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="relative z-10 pt-4 border-t border-[var(--border-subtle)]">
                  <Link
                    to="/contact"
                    className="text-sm font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1.5"
                  >
                    Discuss {sol.shortTitle} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </InteractiveSurface>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
