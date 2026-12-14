import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { useGsapContext } from '../../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { PRODUCTS } from '../../data/corporate';

const LIVE_SCREENSHOTS: Record<string, { src: string; alt: string }> = {
  omnidesk: {
    src: '/images/products/omnidesk.jpg',
    alt: 'Live screenshot of OmniDesk — Autonomous Commerce & COD Management OS',
  },
  salonsync: {
    src: '/images/products/salonsync.jpg',
    alt: 'Live screenshot of SalonSync — Multi-Tenant Salon Operating System',
  },
  xeviocard: {
    src: '/images/products/xeviocard.jpg',
    alt: 'Live screenshot of Xeviocard — Smart NFC & Digital Business Cards platform',
  },
};

const LIVE_SLUGS = ['omnidesk', 'salonsync', 'xeviocard'] as const;

export const ProductEcosystemSection = () => {
  const liveProducts = LIVE_SLUGS.map((slug) =>
    PRODUCTS.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const chatLoop = PRODUCTS.find((p) => p.slug === 'chatloop');

  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;
    if (window.innerWidth < 1024) return;

    const sheets = gsap.utils.toArray<HTMLElement>('[data-pe-sheet]', el);
    sheets.forEach((sheet, idx) => {
      const img = sheet.querySelector('[data-pe-shot]');
      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.05 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sheet,
              start: 'top 85%',
              end: 'top 25%',
              scrub: 0.6,
            },
          }
        );
      }

      if (idx < sheets.length - 1) {
        const nextSheet = sheets[idx + 1];
        gsap.to(sheet, {
          scale: 0.95,
          opacity: 0.78,
          ease: 'none',
          scrollTrigger: {
            trigger: nextSheet,
            start: 'top 82%',
            end: 'top 22%',
            scrub: 0.6,
          },
        });
      }
    });
  });

  return (
    <section
      ref={scope}
      id="product-ecosystem"
      className="relative bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] py-24 sm:py-32"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-14">
        {/* Chapter Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
              Software products running in production.
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Verified live platforms engineered and maintained by NextLoop IT across commerce
              operations, multi-tenant scheduling SaaS, and connected NFC identity.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors inline-flex items-center gap-1 self-start md:self-auto"
          >
            All products <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Sticky Layered Real-Screenshot Product Sheets */}
        <div className="space-y-10 lg:space-y-14">
          {liveProducts.map((product, idx) => {
            const shot = LIVE_SCREENSHOTS[product.slug];
            return (
              <article
                key={product.slug}
                data-pe-sheet
                style={{ top: `${5.5 + idx * 1.1}rem` }}
                className="lg:sticky surface-card rounded-2xl p-6 sm:p-9 lg:p-11 border border-[var(--border-strong)] will-change-transform"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  {/* Left Product Story */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="flex items-center gap-3 text-xs font-medium">
                      <span className="text-[#00B69B]">{product.statusLabel}</span>
                      <span className="text-[var(--text-muted)]">· {product.category}</span>
                    </div>

                    <div>
                      <h3 className="font-editorial font-semibold text-2xl sm:text-3xl text-[var(--text-primary)]">
                        {product.name}
                      </h3>
                      <p className="text-sm sm:text-base text-[#078CE5] font-medium mt-1">
                        {product.tagline}
                      </p>
                    </div>

                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                      {product.overview}
                    </p>

                    <ul className="space-y-1.5 text-sm text-[var(--text-muted)] pt-1">
                      {product.capabilities.slice(0, 3).map((cap) => (
                        <li key={cap}>— {cap}</li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-center gap-5 pt-2">
                      <Link
                        to={`/products/${product.slug}`}
                        className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90 transition-opacity inline-flex items-center gap-2"
                      >
                        Product overview <ArrowRight className="w-4 h-4" />
                      </Link>
                      {product.externalUrl && (
                        <a
                          href={product.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-[var(--text-secondary)] hover:text-[#078CE5] inline-flex items-center gap-1.5 transition-colors"
                        >
                          Visit live site <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Right Real Live Product Screenshot */}
                  {shot && (
                    <div className="lg:col-span-7">
                      <div className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
                        <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[var(--border-strong)]" />
                            <span className="w-2 h-2 rounded-full bg-[var(--border-strong)]" />
                            <span className="w-2 h-2 rounded-full bg-[var(--border-strong)]" />
                          </div>
                          <span className="font-mono text-[11px] truncate">
                            {product.externalUrl?.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                          </span>
                        </div>
                        <div className="aspect-[16/10] w-full overflow-hidden">
                          <img
                            data-pe-shot
                            src={shot.src}
                            alt={shot.alt}
                            loading="lazy"
                            className="w-full h-full object-cover object-top will-change-transform"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Restrained In-Development Notice for ChatLoop */}
        {chatLoop && (
          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2.5 text-sm">
                <span className="font-editorial font-semibold text-[var(--text-primary)]">
                  {chatLoop.name}
                </span>
                <span className="text-xs font-medium text-[#078CE5]">· {chatLoop.statusLabel}</span>
              </div>
              <p className="text-sm text-[var(--text-muted)]">{chatLoop.summary}</p>
            </div>
            <Link
              to="/products/chatloop"
              className="text-sm font-semibold text-[var(--text-primary)] hover:text-[#078CE5] inline-flex items-center gap-1 shrink-0 transition-colors"
            >
              View roadmap <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};
