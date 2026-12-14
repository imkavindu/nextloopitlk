import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Chatbot } from './components/Chatbot';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { Preloader } from './components/Preloader';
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

// Private Staff Admin Routes (strictly lazy-loaded & code-split from public bundle)
const AdminAuthProvider = lazy(() =>
  import('./admin/AdminAuthContext').then((m) => ({ default: m.AdminAuthProvider }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminSectionPlaceholder = lazy(() =>
  import('./pages/admin/AdminSectionPlaceholder').then((m) => ({
    default: m.AdminSectionPlaceholder,
  }))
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
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Suspense>
);

const AppShell = () => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <Suspense fallback={<PageFallback />}>
        <AdminAuthProvider>
          <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminOverviewPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route
              path="/admin/posts"
              element={
                <AdminSectionPlaceholder
                  title="Blog Posts & Categories"
                  permission="posts:read"
                  stageLabel="Scheduled for Phase 04B"
                  description="Database-backed TipTap editorial workspace, categories, tags, drafts, scheduled publishing, and revision history."
                />
              }
            />
            <Route
              path="/admin/projects"
              element={
                <AdminSectionPlaceholder
                  title="Project Management"
                  permission="projects:read"
                  stageLabel="Scheduled for Phase 04B"
                  description="Database-backed portfolio manager for creating, previewing, publishing, unpublishing, and ordering approved client and platform projects."
                />
              }
            />
            <Route
              path="/admin/media"
              element={
                <AdminSectionPlaceholder
                  title="Media Library"
                  permission="media:read"
                  stageLabel="Scheduled for Phase 04C"
                  description="Object storage upload manager with server-side MIME/size validation, dimensions, alt text, and delete reference checks."
                />
              }
            />
            <Route
              path="/admin/news"
              element={
                <AdminSectionPlaceholder
                  title="Tech News Queue"
                  permission="news:read"
                  stageLabel="Scheduled for Phase 04D"
                  description="News sources, RSS feed registry, deduplication checks, and human approval queue for conversion to Insights drafts."
                />
              }
            />
            <Route
              path="/admin/inquiries"
              element={
                <AdminSectionPlaceholder
                  title="Contact Inquiries"
                  permission="inquiries:read"
                  stageLabel="Scheduled for Phase 04B"
                  description="Database-backed contact form submissions synced with /api/contact."
                />
              }
            />
            <Route
              path="/admin/audit-logs"
              element={
                <AdminSectionPlaceholder
                  title="Audit Logs"
                  permission="audit:read"
                  stageLabel="Security Telemetry"
                  description="Immutable server-side record of administrative logins, password resets, staff changes, and publishing actions."
                  isAuditLogs
                />
              }
            />
            <Route
              path="/admin/settings"
              element={
                <AdminSectionPlaceholder
                  title="Website Settings"
                  permission="settings:manage"
                  stageLabel="Scheduled for Phase 04B"
                  description="Corporate identity, SEO defaults, and operational toggles persisted in PostgreSQL."
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AdminAuthProvider>
      </Suspense>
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
      <CustomCursor />
      <Router>
        <RouteScrollReset />
        <AppShell />
      </Router>
    </ThemeProvider>
  );
}
