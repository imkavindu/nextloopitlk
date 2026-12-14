import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { InteractiveSurface } from '../components/InteractiveSurface';
import {
  ArticleCard,
  CategoryFilterBar,
  FeaturedArticleCard,
  TechNewsRail,
  type InsightArticle,
} from '../components/insights/InsightsUI';
import { INSIGHT_CATEGORIES } from '../data/corporate';

/**
 * Published articles list — intentionally empty in Phase 02B.
 * No fabricated articles or unverified technology news are published here;
 * this connects directly to the future CMS & editorial workflow in Phase 04+.
 */
const PUBLISHED_ARTICLES: InsightArticle[] = [];

export const InsightsPage = () => {
  const [activeCategory, setActiveCategory] = useState<string>(INSIGHT_CATEGORIES[0]);
  const [query, setQuery] = useState('');

  const filtered = PUBLISHED_ARTICLES.filter((a) => {
    const matchesCat = activeCategory === 'All Topics' || a.category === activeCategory;
    const matchesQuery =
      !query.trim() ||
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const featured = filtered.find((a) => a.featured);
  const regular = filtered.filter((a) => !a.featured);
  const techNews = PUBLISHED_ARTICLES.filter((a) => a.category === 'Technology News');

  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title="NextLoop Insights — Technology Blog"
        description="Engineering articles, software architecture notes, AI system insights, and human-reviewed technology news from NextLoop IT (Pvt) Ltd."
        path="/insights"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <header className="max-w-3xl space-y-4">
          <span className="eyebrow">NextLoop Insights</span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            Technology Blog &amp; Engineering Insights
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            Deep dives into custom software architecture, AI automation, SaaS product engineering,
            and human-reviewed technology briefings.
          </p>
        </header>

        {/* Search + Category Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
          <CategoryFilterBar
            categories={INSIGHT_CATEGORIES}
            active={activeCategory}
            onSelect={setActiveCategory}
          />
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search insights..."
              aria-label="Search insights"
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg pl-9 pr-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {featured && <FeaturedArticleCard article={featured} />}

            {regular.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {regular.map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            ) : (
              <InteractiveSurface tilt={1.2} scale={1.003} className="surface-card rounded-2xl p-8 sm:p-10 space-y-4">
                <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-display font-bold text-[var(--text-primary)]">
                  Editorial Platform in Preparation
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  NextLoop Insights is architecturally prepared for our upcoming CMS and editorial
                  review pipeline. We do not publish placeholder or unverified articles — verified
                  engineering essays and reviewed technology briefings will appear here upon launch.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/products"
                    className="btn-secondary px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    Explore Platforms <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/contact"
                    className="btn-primary px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    Contact Editorial Team
                  </Link>
                </div>
              </InteractiveSurface>
            )}
          </div>

          <div className="lg:col-span-4 space-y-6">
            <TechNewsRail items={techNews} />
          </div>
        </div>
      </div>
    </div>
  );
};
