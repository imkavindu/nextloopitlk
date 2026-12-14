import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { fetchPublicProjects, type PublicProject } from '../../lib/publicApi';
import { ScrollTrigger } from '../../lib/gsap';

/**
 * Selected Work showcase container.
 * Hidden cleanly until approved portfolio entries are published in Neon DB.
 */
export const SelectedWorkSection = () => {
  const [published, setPublished] = useState<PublicProject[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublicProjects(false).then((list) => {
      if (!active) return;
      setPublished(list);
      if (list.length > 0) {
        window.requestAnimationFrame(() => ScrollTrigger.refresh());
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (published.length === 0) {
    return null;
  }

  const featured = published[0];
  const rest = published.slice(1);

  return (
    <section
      id="selected-work"
      className="relative bg-[var(--bg-subtle)] border-t border-[var(--border-subtle)] py-24 sm:py-32 scroll-mt-20"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
              Selected work.
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Approved engineering engagements built for reliability and maintainability.
            </p>
          </div>
          <Link
            to="/case-studies"
            className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors inline-flex items-center gap-1 self-start md:self-auto"
          >
            All case studies <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pb-16 border-b border-[var(--border-subtle)]">
          {featured.coverImageUrl && (
            <div className="lg:col-span-7">
              <div className="rounded-xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-surface)] aspect-[16/10]">
                <img
                  src={featured.coverImageUrl}
                  alt={featured.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          <div className={featured.coverImageUrl ? 'lg:col-span-5 space-y-5' : 'lg:col-span-12 space-y-5'}>
            <span className="text-xs font-medium text-[#00B69B] block">{featured.category}</span>
            <h3 className="font-editorial font-semibold text-2xl sm:text-3xl tracking-[-0.025em] text-[var(--text-primary)]">
              {featured.name}
            </h3>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {featured.shortDescription}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <Link
                to={`/products/${featured.slug}`}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90 transition-opacity inline-flex items-center gap-1.5"
              >
                Read case study <ArrowRight className="w-4 h-4" />
              </Link>
              {featured.websiteUrl && (
                <a
                  href={featured.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-[var(--text-secondary)] hover:text-[#078CE5] inline-flex items-center gap-1 transition-colors"
                >
                  Visit site <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {rest.length > 0 && (
          <div className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
            {rest.map((cs) => (
              <Link
                key={cs.id}
                to={`/products/${cs.slug}`}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center group"
              >
                <span className="md:col-span-3 text-xs font-medium text-[var(--text-muted)]">
                  {cs.category}
                </span>
                <span className="md:col-span-4 font-editorial font-semibold text-xl text-[var(--text-primary)] group-hover:text-[#078CE5] transition-colors">
                  {cs.name}
                </span>
                <span className="md:col-span-4 text-sm text-[var(--text-secondary)] line-clamp-2">
                  {cs.shortDescription}
                </span>
                <span className="md:col-span-1 flex md:justify-end">
                  <ArrowUpRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[#078CE5] transition-colors" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
