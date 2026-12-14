import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ExternalLink, Sparkles, Wrench } from 'lucide-react';
import { ProductShowcaseMockup } from '../ProductShowcaseMockup';
import { useGsapContext } from '../../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { PRODUCTS } from '../../data/corporate';

const SHOWCASE_SLUGS = ['omnidesk', 'salonsync', 'xeviocard', 'chatloop'] as const;

/**
 * Metrio-inspired sticky layered product storytelling section.
 * - On desktop, each verified product sheet sticks in place while the next sheet
 *   rises over it, smoothly scaling and receding the outgoing card in depth.
 * - 100% semantic dark/light theme surfaces (no hardcoded white/beige in dark mode).
 * - Clearly labels illustrative interface previews as conceptual.
 */
export const StickyProductShowcase = () => {
  const featuredProducts = SHOWCASE_SLUGS.map((slug) =>
    PRODUCTS.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;
    if (window.innerWidth < 1024) return;

    const cards = gsap.utils.toArray<HTMLElement>('[data-sticky-product]', el);
    cards.forEach((card, i) => {
      if (i === cards.length - 1) return;
      const nextCard = cards[i + 1];
      gsap.to(card, {
        scale: 0.94,
        opacity: 0.78,
        ease: 'none',
        scrollTrigger: {
          trigger: nextCard,
          start: 'top 80%',
          end: 'top 22%',
          scrub: 0.6,
        },
      });
    });
  });

  return (
    <section
      ref={scope}
      id="product-ecosystem"
      className="relative py-20 sm:py-28 border-t border-[var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Chapter Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="eyebrow">Product Ecosystem</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)]">
              Software products built and operated by NextLoop IT.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Verified live platforms alongside upcoming initiatives engineered with the same
              production discipline we bring to every client system.
            </p>
          </div>
          <Link
            to="/products"
            className="btn-secondary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 self-start md:self-auto"
          >
            Explore all products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Sticky Layered Product Sheets */}
        <div className="space-y-8 lg:space-y-12">
          {featuredProducts.map((product, idx) => (
            <article
              key={product.slug}
              data-sticky-product
              style={{ top: `${5.5 + idx * 1.15}rem` }}
              className="lg:sticky surface-card rounded-2xl sm:rounded-3xl p-6 sm:p-9 lg:p-11 border border-[var(--border-strong)] will-change-transform"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                {/* Left Product Story */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                        product.status === 'live'
                          ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]'
                          : 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      }`}
                    >
                      {product.statusLabel}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {product.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
                      {product.name}
                    </h3>
                    <p className="text-sm sm:text-base font-medium text-[var(--accent-primary)] mt-1">
                      {product.tagline}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {product.overview}
                  </p>

                  <ul className="space-y-2">
                    {product.capabilities.slice(0, 3).map((cap) => (
                      <li
                        key={cap}
                        className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[var(--accent-teal)] shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <Link
                      to={`/products/${product.slug}`}
                      className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
                    >
                      View Product <ArrowRight className="w-4 h-4" />
                    </Link>
                    {product.status === 'live' && product.externalUrl && (
                      <a
                        href={product.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1.5 transition-colors"
                      >
                        Visit Live Platform <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Right Layered Interface Showcase */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="rounded-2xl p-4 sm:p-6 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                    <ProductShowcaseMockup slug={product.slug} />
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] text-right">
                    Conceptual interface representation of {product.name} capabilities
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Upcoming Independent Ecosystem Preview Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
          <Link
            to="/products/nextloop-studio"
            className="surface-card surface-card-hover rounded-2xl p-6 flex items-start justify-between gap-4 group"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-primary)]">
                <Sparkles className="w-4 h-4" /> Upcoming Platform • studio.nextloopit.com
              </div>
              <h3 className="text-lg font-display font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                NextLoop Studio
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Independent AI-powered business and marketing SaaS workspace currently in
                development.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] shrink-0 mt-1 transition-colors" />
          </Link>

          <Link
            to="/tools"
            className="surface-card surface-card-hover rounded-2xl p-6 flex items-start justify-between gap-4 group"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-teal)]">
                <Wrench className="w-4 h-4" /> Upcoming Platform • tools.nextloopit.com
              </div>
              <h3 className="text-lg font-display font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-teal)] transition-colors">
                NextLoop Tools
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Upcoming free online developer, SEO, and digital business utility directory.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--accent-teal)] shrink-0 mt-1 transition-colors" />
          </Link>
        </div>
      </div>
    </section>
  );
};
