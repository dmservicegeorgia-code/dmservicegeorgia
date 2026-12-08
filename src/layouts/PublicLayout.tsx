import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat';
import { PageLoader } from '@/components/layout/PageLoader';
import { LogoMark } from '@/components/layout/Logo';
import { useI18n } from '@/i18n';
import { track } from '@/analytics';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

/** GA4 page view per route; waits a moment so the page has set its real title. */
function PageViews() {
  const { pathname, search } = useLocation();
  const { lang } = useI18n();
  useEffect(() => {
    const id = setTimeout(() => track.pageView(lang), 1200);
    return () => clearTimeout(id);
  }, [pathname, search, lang]);
  return null;
}

export default function PublicLayout() {
  const { t } = useI18n();
  return (
    <div className="relative isolate flex min-h-screen flex-col">
      {/* Brand backdrop: the logo, huge and blurred, behind every page. Fixed, so it is painted once. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-navy-50 via-white to-aqua-50">
        <LogoMark className="absolute left-1/2 top-[42%] w-[max(100vw,100vh)] max-w-none -translate-x-1/2 -translate-y-1/2 -rotate-6 transform-gpu opacity-[0.32] blur-[18px] sm:blur-[26px]" />
      </div>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">
        {t('skipToContent')}
      </a>
      <ScrollToTop />
      <PageViews />
      <Header />
      <main id="main" className="min-h-screen flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
