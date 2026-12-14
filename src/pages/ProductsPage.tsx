import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { InteractiveSurface } from '../components/InteractiveSurface';
import { getUpcomingPlatforms } from '../data/projects';
import { fetchPublicProjects, type PublicProject } from '../lib/publicApi';

export const ProductsPage = () => {
  const [liveProducts, setLiveProducts] = useState<PublicProject[]>([]);
  const upcomingPlatforms = getUpcomingPlatforms();

  useEffect(() => {
    let active = true;
    fetchPublicProjects(false).then((list) => {
      if (active) setLiveProducts(list);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title="Platform Ecosystem"
        description="Explore upcoming NextLoop IT software platforms including NextLoop Studio and NextLoop Tools, alongside our approved engineering platforms."
        path="/products"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
        <header className="max-w-3xl space-y-4">
          <span className="eyebrow">NextLoop Ecosystem</span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            Software Platforms &amp; Ecosystem
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            NextLoop IT architects focused standalone software platforms alongside client
            engineering partnerships. Publicly approved platforms and upcoming initiatives are listed
            below.
          </p>
        </header>

        {/* Live Published Projects (from Neon DB, only rendered when published) */}
        {liveProducts.length > 0 && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
                Published Platforms
              </h2>
              <span className="text-xs font-mono uppercase px-2.5 py-1 rounded bg-[#00b69b]/15 text-[#00b69b]">
                Published
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {liveProducts.map((product) => (
                <InteractiveSurface
                  key={product.id}
                  tilt={1.6}
                  scale={1.004}
                  className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] block">
                      {product.category}
                    </span>
                    {product.coverImageUrl && (
                      <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                        <img
                          src={product.coverImageUrl}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div>
                      <h3 className="text-xl font-display font-bold text-[var(--text-primary)] mb-1.5">
                        {product.name}
                      </h3>
                      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                        {product.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                    <Link
                      to={`/products/${product.slug}`}
                      className="text-sm font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                    >
                      Details <ArrowRight className="w-4 h-4" />
                    </Link>
                    {product.websiteUrl && (
                      <a
                        href={product.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
                      >
                        Visit <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </InteractiveSurface>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming Platforms */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
              Upcoming Platforms
            </h2>
            <span className="text-xs font-mono uppercase px-2.5 py-1 rounded bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
              In Development — Not Yet Launched
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {upcomingPlatforms.map((platform, idx) => (
              <InteractiveSurface
                key={platform.id}
                tilt={1.6}
                scale={1.004}
                accent={idx % 2 === 1 ? 'teal' : 'blue'}
                className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      {platform.category}
                    </span>
                    <span className="text-[11px] font-mono uppercase px-2.5 py-0.5 rounded bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
                      Upcoming Platform
                    </span>
                  </div>

                  {platform.image && (
                    <div
                      data-cursor-media="true"
                      className="aspect-[16/9] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                    >
                      <img
                        src={platform.image}
                        alt={platform.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div>
                    <h3 className="text-2xl font-display font-bold text-[var(--text-primary)]">
                      {platform.name}
                    </h3>
                    {platform.plannedDomain && (
                      <span className="text-xs font-mono text-[var(--accent-primary)] block mt-1">
                        Planned URL: {platform.plannedDomain}
                      </span>
                    )}
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-3">
                      {platform.overview || platform.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
                  <Link
                    to={`/products/${platform.slug}`}
                    className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1.5 transition-colors"
                  >
                    View Platform Roadmap <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/contact"
                    className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Request updates
                  </Link>
                </div>
              </InteractiveSurface>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
