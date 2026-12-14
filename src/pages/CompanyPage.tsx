import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Globe, ShieldCheck, Layers } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { InteractiveSurface } from '../components/InteractiveSurface';
import { CAPABILITY_GROUPS, COMPANY_INFO } from '../data/corporate';

export const CompanyPage = () => {
  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title="Company — About NextLoop IT (Pvt) Ltd"
        description="Learn about NextLoop IT (Pvt) Ltd, our engineering philosophy, corporate capabilities, and long-term software product vision."
        path="/company"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
        <header className="max-w-3xl space-y-5">
          <span className="eyebrow">About {COMPANY_INFO.legalName}</span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Engineering Reliable Digital Systems for Forward-Looking Organizations
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            Founded on {COMPANY_INFO.foundedDisplay} in {COMPANY_INFO.country},{' '}
            {COMPANY_INFO.legalName} is a private limited technology company focused on custom
            software engineering, scalable e-commerce and web platforms, AI-powered automation, and
            independent SaaS products.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Layers,
              title: 'Systems Thinking',
              body: 'We design software with clear boundaries, type safety, and modular architecture so platforms evolve cleanly as business requirements grow.',
            },
            {
              icon: ShieldCheck,
              title: 'Security & Performance Hygiene',
              body: 'Server-side validation, protected API boundaries, accessible UIs, and lean asset delivery are treated as baseline requirements, not afterthoughts.',
            },
            {
              icon: Globe,
              title: 'Long-Term Product Focus',
              body: 'Because we build and operate our own SaaS and commerce platforms, we bring sustained operational discipline to every client partnership.',
            },
          ].map((item) => (
            <InteractiveSurface
              key={item.title}
              tilt={1.6}
              scale={1.004}
              accent={item.title === 'Security & Performance Hygiene' ? 'teal' : 'blue'}
              className="surface-card rounded-2xl p-6 sm:p-7 space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                <item.icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                {item.title}
              </h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.body}</p>
            </InteractiveSurface>
          ))}
        </section>

        <section className="surface-card rounded-2xl p-7 sm:p-10 space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="eyebrow">How We Work</span>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
              Structured Delivery from Discovery to Production
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: '01',
                title: 'Technical Discovery',
                desc: 'Audit existing systems, define business goals, and align on architecture and scope.',
              },
              {
                step: '02',
                title: 'System Design',
                desc: 'Establish data models, API contracts, security controls, and accessible UI systems.',
              },
              {
                step: '03',
                title: 'Iterative Engineering',
                desc: 'Build in verified milestones with strict type checks, staging previews, and clear reviews.',
              },
              {
                step: '04',
                title: 'Launch & Evolution',
                desc: 'Deploy safely with rollback readiness and support continuous platform improvements.',
              },
            ].map((phase) => (
              <div
                key={phase.step}
                className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2"
              >
                <span className="text-xs font-mono font-semibold text-[var(--accent-primary)]">
                  PHASE {phase.step}
                </span>
                <h3 className="text-base font-display font-bold text-[var(--text-primary)]">
                  {phase.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{phase.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
            Core Technical Practices
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CAPABILITY_GROUPS.map((g) => (
              <InteractiveSurface
                key={g.title}
                tilt={1.5}
                scale={1.003}
                className="surface-card rounded-2xl p-6 space-y-3"
              >
                <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
                  {g.title}
                </h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{g.description}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {g.stack.map((s) => (
                    <span
                      key={s}
                      className="text-xs font-mono px-2.5 py-1 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </InteractiveSurface>
            ))}
          </div>
        </section>

        <section className="surface-card rounded-2xl p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
              Ready to Discuss Your Next Platform?
            </h2>
            <p className="text-sm text-[var(--text-muted)] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
              Direct engineering consultation with {COMPANY_INFO.legalName}.
            </p>
          </div>
          <Link
            to="/contact"
            className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            Schedule Consultation <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>
    </div>
  );
};
