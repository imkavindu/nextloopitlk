import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { InteractiveSurface } from '../components/InteractiveSurface';
import { getPublicProjectBySlug } from '../data/projects';
import { fetchPublicProjectBySlug, type PublicProject } from '../lib/publicApi';

export const ProductDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const wantPreview = searchParams.get('preview') === '1' || searchParams.get('preview') === 'true';

  const upcomingStatic = getPublicProjectBySlug(slug);
  const [dbProject, setDbProject] = useState<PublicProject | null>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [loading, setLoading] = useState(!upcomingStatic);

  useEffect(() => {
    if (upcomingStatic || !slug) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchPublicProjectBySlug(slug, wantPreview)
      .then((res) => {
        if (!active) return;
        if (res) {
          setDbProject(res.project);
          setIsPreview(res.isPreview);
        } else {
          setDbProject(null);
          setIsPreview(false);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, wantPreview, upcomingStatic]);

  if (loading) {
    return (
      <div className="pt-32 pb-24 max-w-3xl mx-auto px-4 sm:px-6 text-sm text-[var(--text-muted)]">
        Loading platform details...
      </div>
    );
  }

  // 1. Static upcoming platform (NextLoop Studio / NextLoop Tools)
  if (upcomingStatic) {
    return (
      <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
        <SEOHead
          title={`${upcomingStatic.name}${upcomingStatic.tagline ? ` — ${upcomingStatic.tagline}` : ''}`}
          description={upcomingStatic.description}
          path={`/products/${upcomingStatic.slug}`}
          image={upcomingStatic.image}
          jsonLd={[
            {
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: upcomingStatic.name,
              applicationCategory: upcomingStatic.category,
              operatingSystem: 'Web',
              description: upcomingStatic.description,
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.nextloopit.com/' },
                { '@type': 'ListItem', position: 2, name: 'Products', item: 'https://www.nextloopit.com/products' },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: upcomingStatic.name,
                  item: `https://www.nextloopit.com/products/${upcomingStatic.slug}`,
                },
              ],
            },
          ]}
        />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> All Platforms
          </Link>

          <InteractiveSurface tilt={1.2} scale={1.002} className="surface-card rounded-2xl p-7 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">
                {upcomingStatic.category}
              </span>
              <span className="text-xs font-mono font-semibold uppercase px-2.5 py-0.5 rounded bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
                Upcoming Platform
              </span>
              {upcomingStatic.plannedDomain && (
                <span className="text-xs font-mono text-[var(--accent-primary)]">
                  Planned URL: {upcomingStatic.plannedDomain}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl font-display font-bold text-[var(--text-primary)]">
              {upcomingStatic.name}
            </h1>
            {upcomingStatic.tagline && (
              <p className="text-lg text-[var(--accent-primary)] font-medium">
                {upcomingStatic.tagline}
              </p>
            )}
            <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-3xl">
              {upcomingStatic.overview || upcomingStatic.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/contact"
                className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                Request Early Access Updates <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="btn-secondary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                Speak with Engineering
              </Link>
            </div>
          </InteractiveSurface>

          {upcomingStatic.capabilities && upcomingStatic.capabilities.length > 0 && (
            <section className="surface-card rounded-2xl p-7 sm:p-9 space-y-5">
              <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
                Planned Architecture &amp; Scope
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {upcomingStatic.capabilities.map((cap) => (
                  <li
                    key={cap}
                    className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    );
  }

  // 2. Not found or unpublished without preview permission
  if (!dbProject) {
    return (
      <div className="pt-32 pb-24 max-w-3xl mx-auto px-4 sm:px-6">
        <SEOHead
          title="Platform Unavailable"
          description="The requested NextLoop IT platform page is unavailable or currently unpublished."
          path="/products"
          noIndex
        />
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] mb-6 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Platforms
        </Link>
        <InteractiveSurface tilt={1.2} scale={1.003} className="surface-card rounded-2xl p-8 space-y-4">
          <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
            Platform Not Found
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            This platform entry is currently unpublished or unavailable. Explore our upcoming
            platforms on the Ecosystem overview or contact our engineering team directly.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="btn-secondary px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5"
            >
              View Upcoming Platforms
            </Link>
            <Link
              to="/contact"
              className="btn-primary px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5"
            >
              Contact Engineering <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </InteractiveSurface>
      </div>
    );
  }

  // 3. Published DB project (or authenticated staff preview)
  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title={dbProject.seoTitle || dbProject.name}
        description={dbProject.metaDescription || dbProject.shortDescription}
        path={`/products/${dbProject.slug}`}
        image={dbProject.ogImageUrl || dbProject.coverImageUrl}
        noIndex={isPreview}
        jsonLd={
          isPreview
            ? null
            : [
                {
                  '@context': 'https://schema.org',
                  '@type': 'SoftwareApplication',
                  name: dbProject.name,
                  applicationCategory: dbProject.category,
                  operatingSystem: 'Web',
                  description: dbProject.metaDescription || dbProject.shortDescription,
                  url: `https://www.nextloopit.com/products/${dbProject.slug}`,
                  publisher: { '@type': 'Organization', name: 'NextLoop IT (Pvt) Ltd' },
                },
                {
                  '@context': 'https://schema.org',
                  '@type': 'BreadcrumbList',
                  itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.nextloopit.com/' },
                    { '@type': 'ListItem', position: 2, name: 'Products', item: 'https://www.nextloopit.com/products' },
                    {
                      '@type': 'ListItem',
                      position: 3,
                      name: dbProject.name,
                      item: `https://www.nextloopit.com/products/${dbProject.slug}`,
                    },
                  ],
                },
              ]
        }
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> All Platforms
        </Link>

        {isPreview && (
          <div className="rounded-xl p-3.5 bg-[#078ce5]/10 border border-[#078ce5]/35 text-xs font-mono text-[#078CE5]">
            Staff Preview — Not publicly published.
          </div>
        )}

        <InteractiveSurface tilt={1.2} scale={1.002} className="surface-card rounded-2xl p-7 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            {dbProject.logoUrl && (
              <img
                src={dbProject.logoUrl}
                alt={`${dbProject.name} logo`}
                className="w-8 h-8 rounded object-contain border border-[var(--border-subtle)]"
              />
            )}
            <span className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">
              {dbProject.category}
            </span>
            <span className="text-xs font-mono font-semibold uppercase px-2.5 py-0.5 rounded bg-[#00b69b]/15 text-[#00b69b]">
              {dbProject.developmentStatus}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-display font-bold text-[var(--text-primary)]">
            {dbProject.name}
          </h1>

          <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-3xl">
            {dbProject.fullDescription || dbProject.shortDescription}
          </p>

          {dbProject.coverImageUrl && (
            <div className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)] aspect-[16/9]">
              <img
                src={dbProject.coverImageUrl}
                alt={dbProject.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            {dbProject.websiteUrl && (
              <a
                href={dbProject.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                Visit {dbProject.name} <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <Link
              to="/contact"
              className="btn-secondary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
            >
              Speak with Engineering
            </Link>
          </div>
        </InteractiveSurface>

        {dbProject.technologies.length > 0 && (
          <section className="surface-card rounded-2xl p-7 sm:p-9 space-y-4">
            <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
              Technology Stack
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {dbProject.technologies.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-mono px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        )}

        {dbProject.gallery.length > 0 && (
          <section className="surface-card rounded-2xl p-7 sm:p-9 space-y-5">
            <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
              Interface Gallery
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {dbProject.gallery.map((item) => (
                <figure
                  key={item.id}
                  className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.altText || dbProject.name}
                    loading="lazy"
                    className="w-full aspect-[16/10] object-cover"
                  />
                  {item.caption && (
                    <figcaption className="px-4 py-2.5 text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
                      {item.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
