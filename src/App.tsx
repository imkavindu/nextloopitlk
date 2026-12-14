import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Chatbot } from './components/Chatbot';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { Preloader } from './components/Preloader';
import { ConceptPreviewBar } from './components/concepts/ConceptPreviewBar';
import { HomePage } from './pages/HomePage';
import { ScrollTrigger } from './lib/gsap';
import { getLenis } from './lib/lenis';
import { useSmoothScroll } from './hooks/useSmoothScroll';

// Route-level code splitting keeps the initial homepage bundle lean.
const CompanyPage = lazy(() =>
  import('./pages/CompanyPage').then((m) => ({ default: m.CompanyPage }))
);
const SolutionsPage = lazy(() =>
  import('./pages/SolutionsPage').then((m) => ({ default: m.SolutionsPage }))
);
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CaseStudiesPage = lazy(() =>
  import('./pages/CaseStudiesPage').then((m) => ({ default: m.CaseStudiesPage }))
);
const InsightsPage = lazy(() =>
  import('./pages/InsightsPage').then((m) => ({ default: m.InsightsPage }))
);
const InsightDetailPage = lazy(() =>
  import('./pages/InsightDetailPage').then((m) => ({ default: m.InsightDetailPage }))
);
const ToolsPage = lazy(() =>
  import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicy = lazy(() =>
  import('./pages/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

// Hero Concept Preview Routes
const ConceptsIndexPage = lazy(() =>
  import('./pages/preview/ConceptsIndexPage').then((m) => ({ default: m.ConceptsIndexPage }))
);
const ConceptAPage = lazy(() =>
  import('./pages/preview/ConceptAPage').then((m) => ({ default: m.ConceptAPage }))
);
const ConceptBPage = lazy(() =>
  import('./pages/preview/ConceptBPage').then((m) => ({ default: m.ConceptBPage }))
);
const ConceptCPage = lazy(() =>
  import('./pages/preview/ConceptCPage').then((m) => ({ default: m.ConceptCPage }))
);

const RouteScrollReset = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'auto' });
        ScrollTrigger.refresh();
        return;
      }
    }

    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    ScrollTrigger.refresh();
  }, [pathname, hash]);

  return null;
};

const PageFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center pt-28">
    <span className="text-xs font-mono uppercase tracking-[0.18em] text-[var(--text-muted)]">
      Loading...
    </span>
  </div>
);

const AppRoutes = () => (
  <Suspense fallback={<PageFallback />}>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/company" element={<CompanyPage />} />
      <Route path="/about" element={<CompanyPage />} />
      <Route path="/solutions" element={<SolutionsPage />} />
      <Route path="/services" element={<SolutionsPage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:slug" element={<ProductDetailPage />} />
      <Route path="/case-studies" element={<CaseStudiesPage />} />
      <Route path="/portfolio" element={<CaseStudiesPage />} />
      <Route path="/insights" element={<InsightsPage />} />
      <Route path="/insights/:slug" element={<InsightDetailPage />} />
      <Route path="/blog" element={<InsightsPage />} />
      <Route path="/blog/:slug" element={<InsightDetailPage />} />
      <Route path="/tools" element={<ToolsPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/terms-and-conditions" element={<TermsPage />} />
      <Route path="/preview/concepts" element={<ConceptsIndexPage />} />
      <Route path="/preview/concept-a" element={<ConceptAPage />} />
      <Route path="/preview/concept-b" element={<ConceptBPage />} />
      <Route path="/preview/concept-c" element={<ConceptCPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Suspense>
);

const AppShell = () => {
  const { pathname } = useLocation();
  const isPreview = pathname.startsWith('/preview');

  if (isPreview) {
    return (
      <div className="min-h-screen flex flex-col relative z-10">
        <main className="flex-1 w-full">
          <AppRoutes />
        </main>
        <ConceptPreviewBar />
      </div>
    );
  }

  return (
    <>
      <Preloader />
      <div className="min-h-screen flex flex-col relative z-10">
        <Navbar />

        <main className="flex-1 w-full">
          <AppRoutes />
        </main>

        <Footer />
        <ScrollToTopButton />
        <Chatbot />
      </div>
    </>
  );
};

export default function App() {
  useSmoothScroll();

  return (
    <ThemeProvider>
      <Router>
        <RouteScrollReset />
        <AppShell />
      </Router>
    </ThemeProvider>
  );
}
