import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { CASE_STUDIES } from '../data/corporate';

export const CaseStudiesPage = () => {
  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title="Portfolio & Case Studies"
        description="Verified production systems engineered by NextLoop IT across e-commerce marketplaces, COD operations, multi-tenant SaaS, and connected NFC hardware."
        path="/case-studies"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        <header className="max-w-3xl space-y-4">
          <span className="eyebrow">Portfolio &amp; Case Studies</span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            Verified Engineering Work
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            Selected live systems built and deployed by NextLoop IT across commerce, multi-tenant
            SaaS, and connected digital products.
          </p>
        </header>

        <div className="space-y-6">
          {CASE_STUDIES.map((cs) => (
            <article
              key={cs.slug}
              id={cs.slug}
              className="surface-card rounded-2xl p-7 sm:p-9 space-y-6 scroll-mt-24"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                    {cs.category}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] mt-1">
                    {cs.title}
                  </h2>
                </div>
                {cs.liveUrl && (
                  <a
                    href={cs.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 self-start"
                  >
                    Visit Live System <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                  <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    Operational Context
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {cs.challenge}
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                  <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    Engineering Approach
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {cs.approach}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {cs.deliverables.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--text-primary)]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    {d}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="surface-card rounded-2xl p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
              Planning a Custom Platform or Modernization?
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Talk directly with our engineering team about your architecture requirements.
            </p>
          </div>
          <Link
            to="/contact"
            className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 shrink-0"
          >
            Start a Consultation <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
