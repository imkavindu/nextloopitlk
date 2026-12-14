import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ExternalLink, Layers } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { InteractiveSurface } from '../components/InteractiveSurface';
import { fetchPublicProjects, type PublicProject } from '../lib/publicApi';

export const CaseStudiesPage = () => {
  const [publishedProjects, setPublishedProjects] = useState<PublicProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicProjects(false)
      .then((list) => {
        if (active) setPublishedProjects(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title="Portfolio & Case Studies"
        description="NextLoop IT (Pvt) Ltd engineering portfolio and technical case studies — approved engagements published upon review."
        path="/case-studies"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        <header className="max-w-3xl space-y-4">
          <span className="eyebrow">Portfolio &amp; Case Studies</span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            Engineering Work &amp; Case Studies
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            Our curated portfolio of client-approved engineering engagements is managed carefully and
            published here upon review.
          </p>
        </header>

        {loading ? (
          <div className="surface-card rounded-2xl p-8 text-sm text-[var(--text-muted)]">
            Loading approved portfolio...
          </div>
        ) : publishedProjects.length > 0 ? (
          <div className="space-y-6">
            {publishedProjects.map((project) => (
              <InteractiveSurface
                key={project.id}
                tilt={1.2}
                scale={1.002}
                className="surface-card rounded-2xl p-7 sm:p-9 space-y-6 scroll-mt-24"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                      {project.category}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] mt-1">
                      <Link to={`/products/${project.slug}`} className="hover:underline">
                        {project.name}
                      </Link>
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/products/${project.slug}`}
                      className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      View Case Study <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {project.websiteUrl && (
                      <a
                        href={project.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        Visit Live System <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {project.fullDescription || project.shortDescription}
                </p>

                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    {project.technologies.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--text-primary)]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </InteractiveSurface>
            ))}
          </div>
        ) : (
          <InteractiveSurface
            tilt={1.2}
            scale={1.003}
            className="surface-card rounded-2xl p-8 sm:p-10 space-y-5"
          >
            <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
              Portfolio Curation in Progress
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              NextLoop IT is preparing an updated, client-approved showcase of custom software,
              e-commerce, SaaS, and AI engineering work. Unconfirmed or unfinalized project entries
              are temporarily withheld while documentation is completed.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/solutions"
                className="btn-secondary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                Explore Solutions
              </Link>
              <Link
                to="/contact"
                className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                Request Capabilities Brief <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </InteractiveSurface>
        )}

        <InteractiveSurface
          tilt={1}
          scale={1.002}
          accent="teal"
          className="surface-card rounded-2xl p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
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
        </InteractiveSurface>
      </div>
    </div>
  );
};
