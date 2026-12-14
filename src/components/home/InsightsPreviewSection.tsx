import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useGsapContext } from '../../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { INSIGHT_EDITORIAL_TRACKS } from '../../data/corporate';
import { InteractiveSurface } from '../InteractiveSurface';
import { fetchPublicPosts, type PublicPostSummary } from '../../lib/publicApi';

export const InsightsPreviewSection = () => {
  const [publishedPosts, setPublishedPosts] = useState<PublicPostSummary[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublicPosts({ limit: 4 }).then((res) => {
      if (active) setPublishedPosts(res.posts);
    });
    return () => {
      active = false;
    };
  }, []);

  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;
    const heading = el.querySelector('[data-ip-heading]');
    if (heading) {
      gsap.fromTo(
        heading,
        { yPercent: 36, opacity: 0.2 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.6,
          },
        }
      );
    }
  });

  return (
    <section
      ref={scope}
      className="bg-[var(--bg-subtle)] border-t border-[var(--border-subtle)] py-24 sm:py-32"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="overflow-hidden">
              <h2
                data-ip-heading
                className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]"
              >
                NextLoop Insights
              </h2>
            </div>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Our engineering publication covering AI news, technology briefings, software
              architecture notes, and company updates.
            </p>
          </div>
          <Link
            to="/insights"
            className="group text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors inline-flex items-center gap-1 self-start md:self-auto"
          >
            Visit Insights{' '}
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {publishedPosts.length > 0
            ? publishedPosts.map((post) => (
                <InteractiveSurface
                  key={post.id}
                  tilt={0}
                  scale={1}
                  accent="blue"
                  className="rounded-lg -mx-3 sm:-mx-4 px-3 sm:px-4"
                >
                  <Link
                    to={`/insights/${post.slug}`}
                    className="relative z-10 py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline group"
                  >
                    <span className="md:col-span-4 font-editorial font-semibold text-xl text-[var(--text-primary)] group-hover:text-[#078CE5] transition-colors">
                      {post.title}
                    </span>
                    <span className="md:col-span-6 text-sm text-[var(--text-secondary)] line-clamp-2">
                      {post.excerpt}
                    </span>
                    <span className="md:col-span-2 text-xs text-[var(--text-muted)] md:text-right inline-flex md:justify-end items-center gap-1">
                      {post.categoryName} · {post.readingTimeMinutes}m
                    </span>
                  </Link>
                </InteractiveSurface>
              ))
            : INSIGHT_EDITORIAL_TRACKS.map((track) => (
                <InteractiveSurface
                  key={track.num}
                  tilt={0}
                  scale={1}
                  accent="blue"
                  className="rounded-lg -mx-3 sm:-mx-4 px-3 sm:px-4"
                >
                  <Link
                    to="/insights"
                    className="relative z-10 py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline group"
                  >
                    <span className="md:col-span-4 font-editorial font-semibold text-xl text-[var(--text-primary)] group-hover:text-[#078CE5] transition-colors">
                      {track.title}
                    </span>
                    <span className="md:col-span-6 text-sm text-[var(--text-secondary)]">
                      {track.desc}
                    </span>
                    <span className="md:col-span-2 text-xs text-[var(--text-muted)] md:text-right inline-flex md:justify-end items-center gap-1">
                      Editorial platform in preparation
                    </span>
                  </Link>
                </InteractiveSurface>
              ))}
        </div>
      </div>
    </section>
  );
};
