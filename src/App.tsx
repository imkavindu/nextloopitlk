import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Preloader } from './components/Preloader';
import { HomePage } from './pages/HomePage';
import { isTouchCoarseDevice } from './lib/motionPrefs';
import { useSmoothScroll } from './hooks/useSmoothScroll';

const CustomCursor = lazy(() =>
  import('./components/CustomCursor').then((m) => ({ default: m.CustomCursor }))
);
const Chatbot = lazy(() =>
  import('./components/Chatbot').then((m) => ({ default: m.Chatbot }))
);
const ScrollToTopButton = lazy(() =>
  import('./components/ScrollToTopButton').then((m) => ({ default: m.ScrollToTopButton }))
);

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
const AdminPostsPage = lazy(() =>
  import('./pages/admin/AdminPostsPage').then((m) => ({ default: m.AdminPostsPage }))
);
const AdminProjectsPage = lazy(() =>
  import('./pages/admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage }))
);
const AdminInquiriesPage = lazy(() =>
  import('./pages/admin/AdminInquiriesPage').then((m) => ({ default: m.AdminInquiriesPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminMediaPage = lazy(() =>
  import('./pages/admin/AdminMediaPage').then((m) => ({ default: m.AdminMediaPage }))
);
const AdminNewsPage = lazy(() =>
  import('./pages/admin/AdminNewsPage').then((m) => ({ default: m.AdminNewsPage }))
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
        if (!isTouchCoarseDevice()) {
          void import('./lib/gsap').then(({ ScrollTrigger }) => ScrollTrigger.refresh());
        }
        return;
      }
    }

    if (isTouchCoarseDevice()) {
      window.scrollTo(0, 0);
      return;
    }

    void import('./lib/lenis').then(({ getLenis }) => {
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    });
    void import('./lib/gsap').then(({ ScrollTrigger }) => ScrollTrigger.refresh());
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
            <Route path="/admin/posts" element={<AdminPostsPage initialTab="posts" />} />
            <Route path="/admin/categories" element={<AdminPostsPage initialTab="categories" />} />
            <Route path="/admin/projects" element={<AdminProjectsPage />} />
            <Route path="/admin/media" element={<AdminMediaPage />} />
            <Route path="/admin/news" element={<AdminNewsPage />} />
            <Route path="/admin/inquiries" element={<AdminInquiriesPage />} />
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
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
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
        <DelayedUtilities />
      </div>
    </>
  );
};

const DelayedUtilities = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const activate = () => setReady(true);
    const t = window.setTimeout(activate, 3200);
    window.addEventListener('pointerdown', activate, { passive: true, once: true });
    window.addEventListener('scroll', activate, { passive: true, once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('pointerdown', activate);
      window.removeEventListener('scroll', activate);
    };
  }, []);

  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <ScrollToTopButton />
      <Chatbot />
    </Suspense>
  );
};

export default function App() {
  useSmoothScroll();
  const [enableDesktopCursor, setEnableDesktopCursor] = useState(false);

  useEffect(() => {
    if (!isTouchCoarseDevice()) {
      setEnableDesktopCursor(true);
    }
  }, []);

  return (
    <ThemeProvider>
      {enableDesktopCursor && (
        <Suspense fallback={null}>
          <CustomCursor />
        </Suspense>
      )}
      <Router>
        <RouteScrollReset />
        <AppShell />
      </Router>
    </ThemeProvider>
  );
}
