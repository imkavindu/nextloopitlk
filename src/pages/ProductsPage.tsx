import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { ProductShowcaseMockup } from '../components/ProductShowcaseMockup';
import { PRODUCTS } from '../data/corporate';

export const ProductsPage = () => {
  const liveProducts = PRODUCTS.filter((p) => p.status === 'live');
  const upcomingProducts = PRODUCTS.filter((p) => p.status === 'upcoming');

  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title="Product Ecosystem"
        description="Explore live products engineered by NextLoop IT (OmniDesk, SalonSync, Xeviocard) alongside upcoming platforms including NextLoop Studio, NextLoop Tools, and ChatLoop."
        path="/products"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
        <header className="max-w-3xl space-y-4">
          <span className="eyebrow">NextLoop Product Ecosystem</span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            Live Products &amp; Upcoming Platforms
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            NextLoop IT develops focused software products across commerce operations, multi-tenant
            SaaS, connected NFC hardware, and AI-powered business tooling.
          </p>
        </header>

        {/* Live Products */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
              Live Products
            </h2>
            <span className="text-xs font-mono uppercase px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-500">
              Available Now
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {liveProducts.map((product) => (
              <div
                key={product.slug}
                className="group surface-card surface-card-hover rounded-2xl p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] block">
                    {product.category}
                  </span>
                  <ProductShowcaseMockup slug={product.slug} />
                  <div>
                    <h3 className="text-xl font-display font-bold text-[var(--text-primary)] mb-1.5">
                      {product.name}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                      {product.summary}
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
                  {product.externalUrl && (
                    <a
                      href={product.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
                    >
                      Launch <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Upcoming Platforms */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
              Upcoming Platforms
            </h2>
            <span className="text-xs font-mono uppercase px-2.5 py-1 rounded bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]">
              In Development — Not Yet Launched
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {upcomingProducts.map((product) => (
              <div
                key={product.slug}
                className="group surface-card rounded-2xl p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      {product.category}
                    </span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]">
                      {product.statusLabel}
                    </span>
                  </div>
                  <ProductShowcaseMockup slug={product.slug} />
                  <div>
                    <h3 className="text-xl font-display font-bold text-[var(--text-primary)]">
                      {product.name}
                    </h3>
                    {product.plannedDomain && (
                      <span className="text-xs font-mono text-[var(--accent-primary)] block mt-1">
                        Planned: {product.plannedDomain}
                      </span>
                    )}
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed mt-2">
                      {product.summary}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <Link
                    to={`/products/${product.slug}`}
                    className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1"
                  >
                    View Roadmap <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
