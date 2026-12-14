import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const CONCEPTS = [
  { id: 'a', label: 'Concept A', to: '/preview/concept-a' },
  { id: 'b', label: 'Concept B', to: '/preview/concept-b' },
  { id: 'c', label: 'Concept C', to: '/preview/concept-c' },
] as const;

/**
 * Unobtrusive preview switcher shown only on /preview/* routes.
 * Hidden when `?clean=1` is present for clean presentation screenshots/videos.
 */
export const ConceptPreviewBar = () => {
  const { pathname, search } = useLocation();
  const { theme, toggleTheme } = useTheme();

  if (new URLSearchParams(search).get('clean') === '1') return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-1 p-1.5 rounded-xl bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--border-strong)] shadow-xl text-xs">
      <Link
        to="/preview/concepts"
        aria-label="All hero concepts"
        className={`p-1.5 rounded-lg transition-colors ${
          pathname === '/preview/concepts'
            ? 'bg-[#078CE5] text-white'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
        }`}
      >
        <LayoutGrid className="w-3.5 h-3.5" />
      </Link>
      {CONCEPTS.map((c) => {
        const active = pathname === c.to;
        return (
          <Link
            key={c.id}
            to={c.to}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              active
                ? 'bg-[#078CE5] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {c.label}
          </Link>
        );
      })}
      <span className="w-px h-4 bg-[var(--border-subtle)] mx-0.5" aria-hidden />
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="px-2.5 py-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] inline-flex items-center gap-1"
      >
        {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        <span className="hidden sm:inline capitalize">{theme}</span>
      </button>
    </div>
  );
};
