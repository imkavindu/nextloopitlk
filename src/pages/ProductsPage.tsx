import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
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
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
              Live Products
            </h2>
            <span className="text-xs font-mono uppercase px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-500">
              Available Now
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {liveProducts.map((product) => (
              <div
                key={product.slug}
                className="surface-card surface-card-hover rounded-2xl p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                    <product.icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] block">
                    {product.category}
                  </span>
                  <h3 className="text-xl font-display font-bold text-[var(--text-primary)]">
                    {product.name}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {product.summary}
                  </p>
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
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
              Upcoming Platforms
            </h2>
            <span className="text-xs font-mono uppercase px-2.5 py-1 rounded bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]">
              In Development — Not Yet Launched
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcomingProducts.map((product) => (
              <div
                key={product.slug}
                className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)] flex items-center justify-center">
                      <product.icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]">
                      {product.statusLabel}
                    </span>
                  </div>
                  <h3 className="text-xl font-display font-bold text-[var(--text-primary)]">
                    {product.name}
                  </h3>
                  {product.plannedDomain && (
                    <span className="text-xs font-mono text-[var(--accent-primary)] block">
                      Planned: {product.plannedDomain}
                    </span>
                  )}
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {product.summary}
                  </p>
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
