import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { PRODUCTS } from '../data/corporate';

export const ProductDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const product = PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    return (
      <div className="pt-32 pb-24 max-w-3xl mx-auto px-4 sm:px-6">
        <SEOHead
          title="Product Not Found"
          description="The requested NextLoop IT product page could not be found."
          path="/products"
        />
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] mb-6 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>
        <div className="surface-card rounded-2xl p-8 space-y-3">
          <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
            Product Not Found
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Please explore our live and upcoming platforms on the Products overview page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title={`${product.name} — ${product.tagline}`}
        description={product.summary}
        path={`/products/${product.slug}`}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> All Products
        </Link>

        <header className="surface-card rounded-2xl p-7 sm:p-10 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">
              {product.category}
            </span>
            <span
              className={`text-xs font-mono font-semibold uppercase px-2.5 py-0.5 rounded ${
                product.status === 'live'
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : 'bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]'
              }`}
            >
              {product.statusLabel}
            </span>
            {product.plannedDomain && (
              <span className="text-xs font-mono text-[var(--accent-primary)]">
                Planned URL: {product.plannedDomain}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-display font-bold text-[var(--text-primary)]">
            {product.name}
          </h1>
          <p className="text-lg text-[var(--accent-primary)] font-medium">{product.tagline}</p>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-3xl">
            {product.overview}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {product.status === 'live' && product.externalUrl ? (
              <a
                href={product.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                Visit {product.name} <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <Link
                to="/contact"
                className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                Request Early Access Updates <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link
              to="/contact"
              className="btn-secondary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
            >
              Speak with Engineering
            </Link>
          </div>
        </header>

        <section className="surface-card rounded-2xl p-7 sm:p-9 space-y-5">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
            {product.status === 'live' ? 'Core Capabilities' : 'Planned Architecture & Scope'}
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {product.capabilities.map((cap) => (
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
      </div>
    </div>
  );
};
