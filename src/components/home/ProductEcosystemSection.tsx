import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { fetchPublicProjects, type PublicProject } from '../../lib/publicApi';
import { ScrollTrigger } from '../../lib/gsap';

/**
 * Product Ecosystem showcase container.
 * Hidden cleanly whenever zero approved DB projects are published with featured=true.
 */
export const ProductEcosystemSection = () => {
  const [featured, setFeatured] = useState<PublicProject[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublicProjects(true).then((list) => {
      if (!active) return;
      setFeatured(list);
      if (list.length > 0) {
        window.requestAnimationFrame(() => ScrollTrigger.refresh());
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (featured.length === 0) {
    return null;
  }

  return (
    <section
      id="product-ecosystem"
      className="relative bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] py-24 sm:py-32 scroll-mt-20"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
              Software platforms in production.
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Approved platforms engineered and maintained by NextLoop IT.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors inline-flex items-center gap-1 self-start md:self-auto"
          >
            All platforms <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="space-y-8">
          {featured.map((project) => (
            <article
              key={project.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-5 space-y-5">
                <div className="flex items-center gap-3 text-xs font-medium">
                  <span className="text-[#00B69B] uppercase">{project.developmentStatus}</span>
                  <span className="text-[var(--text-muted)]">· {project.category}</span>
                </div>

                <div>
                  <h3 className="font-editorial font-semibold text-2xl sm:text-3xl tracking-[-0.025em] text-[var(--text-primary)]">
                    {project.name}
                  </h3>
                </div>

                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {project.shortDescription}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to={`/products/${project.slug}`}
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90 transition-opacity inline-flex items-center gap-1.5"
                  >
                    Platform overview <ArrowRight className="w-4 h-4" />
                  </Link>
                  {project.websiteUrl && (
                    <a
                      href={project.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[var(--text-secondary)] hover:text-[#078CE5] inline-flex items-center gap-1 transition-colors"
                    >
                      Visit website <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {project.coverImageUrl && (
                <div className="lg:col-span-7">
                  <div className="rounded-xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)] aspect-[16/10]">
                    <img
                      src={project.coverImageUrl}
                      alt={project.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
