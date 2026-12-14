import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { INSIGHT_EDITORIAL_TRACKS } from '../../data/corporate';

export const InsightsPreviewSection = () => {
  return (
    <section className="bg-[var(--bg-subtle)] border-t border-[var(--border-subtle)] py-24 sm:py-32">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
              NextLoop Insights
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Our upcoming editorial publication covering AI news, technology briefings, software
              engineering notes, and company updates. No unverified or placeholder articles are
              published prior to editorial launch.
            </p>
          </div>
          <Link
            to="/insights"
            className="text-sm font-semibold text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors inline-flex items-center gap-1 self-start md:self-auto"
          >
            Visit Insights <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {INSIGHT_EDITORIAL_TRACKS.map((track) => (
            <Link
              key={track.num}
              to="/insights"
              className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline group"
            >
              <span className="md:col-span-4 font-editorial font-semibold text-xl text-[var(--text-primary)] group-hover:text-[#078CE5] transition-colors">
                {track.title}
              </span>
              <span className="md:col-span-6 text-sm text-[var(--text-secondary)]">
                {track.desc}
              </span>
              <span className="md:col-span-2 text-xs text-[var(--text-muted)] md:text-right">
                Editorial platform in preparation
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
