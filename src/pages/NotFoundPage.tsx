import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';

export const NotFoundPage = () => {
  return (
    <div className="pt-36 pb-24 max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-6">
      <SEOHead
        title="Page Not Found"
        description="The page you requested could not be found on NextLoop IT."
        path="/404"
        noIndex
      />
      <span className="eyebrow justify-center">404 • Route Not Found</span>
      <h1 className="text-4xl sm:text-5xl font-display font-bold text-[var(--text-primary)]">
        This page does not exist.
      </h1>
      <p className="text-sm sm:text-base text-[var(--text-muted)]">
        The URL may have moved or is not yet published. Return to the homepage to explore NextLoop
        IT solutions and products.
      </p>
      <div>
        <Link
          to="/"
          className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Homepage
        </Link>
      </div>
    </div>
  );
};
