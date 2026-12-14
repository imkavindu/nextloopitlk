import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Newspaper,
  Tag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PublicPostDetail, PublicPostSummary } from '../../lib/publicApi';
import { optimizeCloudinaryUrl } from '../../lib/cloudinaryUrl';

function formatPublishedDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const CategoryFilterBar = ({
  categories,
  active,
  onSelect,
}: {
  categories: readonly string[];
  active: string;
  onSelect: (category: string) => void;
}) => (
  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Article categories">
    {categories.map((cat) => {
      const selected = cat === active;
      return (
        <button
          key={cat}
          type="button"
          role="tab"
          aria-selected={selected}
          onClick={() => onSelect(cat)}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
            selected
              ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
              : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
          }`}
        >
          {cat}
        </button>
      );
    })}
  </div>
);

export const FeaturedArticleCard = ({ article }: { article: PublicPostSummary }) => (
  <article className="surface-card surface-card-hover rounded-2xl overflow-hidden flex flex-col justify-between">
    {article.featuredImageUrl && (
      <div className="aspect-[21/9] bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] overflow-hidden">
        <img
          src={optimizeCloudinaryUrl(article.featuredImageUrl, 'card')}
          alt={article.featuredImageAlt || article.title}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>
    )}
    <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
      <div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--accent-primary)] mb-3">
          <span className="uppercase tracking-[0.14em]">{article.categoryName}</span>
          <span className="text-[var(--text-muted)]">•</span>
          <span className="text-[var(--text-muted)] inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {article.readingTimeMinutes} min read
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] mb-3">
          <Link
            to={`/insights/${article.slug}`}
            className="hover:text-[var(--accent-primary)] transition-colors"
          >
            {article.title}
          </Link>
        </h2>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          {article.excerpt}
        </p>
      </div>
      <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
        <span>
          {article.authorName} • {formatPublishedDate(article.publishedAt)}
        </span>
        <Link
          to={`/insights/${article.slug}`}
          className="text-[var(--accent-primary)] font-semibold inline-flex items-center gap-1 hover:underline"
        >
          Read Article <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  </article>
);

export const ArticleCard = ({ article }: { article: PublicPostSummary }) => (
  <article className="surface-card surface-card-hover rounded-2xl overflow-hidden flex flex-col justify-between">
    <div>
      {article.featuredImageUrl && (
        <div className="aspect-[16/9] bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] overflow-hidden">
          <img
            src={optimizeCloudinaryUrl(article.featuredImageUrl, 'card')}
            alt={article.featuredImageAlt || article.title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="p-6">
        <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)]">
          {article.categoryName}
        </span>
        <h3 className="text-lg font-display font-bold text-[var(--text-primary)] mt-2 mb-2">
          <Link
            to={`/insights/${article.slug}`}
            className="hover:text-[var(--accent-primary)] transition-colors"
          >
            {article.title}
          </Link>
        </h3>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">{article.excerpt}</p>
      </div>
    </div>
    <div className="px-6 py-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
      <span className="inline-flex items-center gap-1">
        <Calendar className="w-3.5 h-3.5" /> {formatPublishedDate(article.publishedAt)}
      </span>
      <Link
        to={`/insights/${article.slug}`}
        className="text-[var(--accent-primary)] font-semibold inline-flex items-center gap-1 hover:underline"
      >
        Read <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  </article>
);

export const TechNewsRail = ({ items }: { items: PublicPostSummary[] }) => (
  <aside className="surface-card rounded-2xl p-6 space-y-4">
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Newspaper className="w-4 h-4 text-[var(--accent-secondary)]" />
        <h3 className="text-sm font-display font-bold text-[var(--text-primary)]">
          Curated Technology News
        </h3>
      </div>
      <a
        href="/rss.xml"
        className="text-[11px] font-mono text-[var(--accent-primary)] hover:underline"
      >
        RSS
      </a>
    </div>
    {items.length === 0 ? (
      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
        Verified technology news briefings with human editorial review and source attribution will
        appear here once published by our editorial team.
      </p>
    ) : (
      <ul className="space-y-3 divide-y divide-[var(--border-subtle)]">
        {items.map((item) => (
          <li key={item.slug} className="pt-3 first:pt-0">
            <Link
              to={`/insights/${item.slug}`}
              className="text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors block"
            >
              {item.title}
            </Link>
            <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
              {formatPublishedDate(item.publishedAt)}
            </span>
          </li>
        ))}
      </ul>
    )}
  </aside>
);

export const ArticleDetailLayout = ({
  article,
  related = [],
  isPreview = false,
  loading = false,
}: {
  article: PublicPostDetail | null;
  related?: PublicPostSummary[];
  isPreview?: boolean;
  loading?: boolean;
}) => {
  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-20">
        <div className="surface-card rounded-2xl p-8 text-sm text-[var(--text-muted)]">
          Loading article...
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-20">
        <Link
          to="/insights"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] mb-8 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to NextLoop Insights
        </Link>
        <div className="surface-card rounded-2xl p-8 sm:p-10 space-y-4">
          <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-primary)]">
            <BookOpen className="w-5 h-5" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
            Article Not Published Yet
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            This article URL is not currently published. Explore published briefings on NextLoop
            Insights or speak directly with our engineering team.
          </p>
          <div className="pt-2">
            <Link
              to="/contact"
              className="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2"
            >
              Contact Our Team <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-20 space-y-8">
      <Link
        to="/insights"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Insights
      </Link>

      {isPreview && (
        <div className="rounded-xl p-3.5 bg-[#078ce5]/10 border border-[#078ce5]/35 text-xs font-mono text-[#078CE5]">
          Staff Preview — Status: {article.status}. Not publicly visible or indexed.
        </div>
      )}

      <header className="space-y-4 pb-8 border-b border-[var(--border-subtle)]">
        <span className="eyebrow">{article.categoryName}</span>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] leading-tight">
          {article.title}
        </h1>
        {article.excerpt && (
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">{article.excerpt}</p>
        )}
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)] pt-2">
          <span>{article.authorName}</span>
          <span>•</span>
          <time dateTime={article.publishedAt}>{formatPublishedDate(article.publishedAt)}</time>
          <span>•</span>
          <span>{article.readingTimeMinutes} min read</span>
        </div>
      </header>

      {article.featuredImageUrl && (
        <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <img
            src={optimizeCloudinaryUrl(article.featuredImageUrl, 'article')}
            alt={article.featuredImageAlt || article.title}
            className="w-full max-h-[460px] object-cover"
          />
        </div>
      )}

      <div
        className="nl-prose py-2 text-[var(--text-secondary)] leading-relaxed text-base"
        dangerouslySetInnerHTML={{ __html: article.contentHtml }}
      />

      {article.sourceUrl && (
        <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
          <span>Original Source Attribution</span>
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1 break-all"
          >
            {article.sourceUrl} <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      )}

      {article.tags.length > 0 && (
        <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
          <Tag className="w-4 h-4 text-[var(--text-muted)]" />
          {article.tags.map((t) => (
            <span
              key={t.id}
              className="text-xs px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
            >
              {t.name}
            </span>
          ))}
        </div>
      )}

      {related.length > 0 && (
        <section className="pt-10 border-t border-[var(--border-subtle)] space-y-5">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
            Related Articles
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {related.map((rel) => (
              <ArticleCard key={rel.id} article={rel} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
